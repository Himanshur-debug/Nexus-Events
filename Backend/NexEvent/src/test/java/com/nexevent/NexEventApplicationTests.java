package com.nexevent;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.nexevent.dao.EventRepository;
import com.nexevent.dao.OrderRepository;
import com.nexevent.dao.TicketTypeRepository;
import com.nexevent.dao.UserRepository;
import com.nexevent.entities.Event;
import com.nexevent.entities.Order;
import com.nexevent.entities.TicketType;
import com.nexevent.entities.User;
import com.nexevent.enums.EventStatus;
import com.nexevent.enums.OrderStatus;
import com.nexevent.enums.Role;
import com.nexevent.service.EmailService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Map;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class NexEventApplicationTests {

	@Autowired
	private MockMvc mockMvc;

	@Autowired
	private ObjectMapper objectMapper;

	@Autowired
	private UserRepository userRepository;

	@Autowired
	private EventRepository eventRepository;

	@Autowired
	private TicketTypeRepository ticketTypeRepository;

	@Autowired
	private OrderRepository orderRepository;

	@Autowired
	private PasswordEncoder passwordEncoder;

	@MockBean
	private EmailService emailService;

	private String hostToken;
	private String customerToken;

	@BeforeEach
	void setUp() throws Exception {
		orderRepository.deleteAll();
		ticketTypeRepository.deleteAll();
		eventRepository.deleteAll();
		userRepository.deleteAll();

		hostToken = registerAndGetToken("host_user", "host@example.com", "HOST");
		customerToken = registerAndGetToken("cust_user", "customer@example.com", "CUSTOMER");
	}

	private String registerAndGetToken(String username, String email, String role) throws Exception {
		String body = objectMapper.writeValueAsString(Map.of(
				"username", username,
				"email", email,
				"password", "Password123!",
				"firstName", "Test",
				"lastName", "User",
				"phoneNumber", "1234567890",
				"role", role
		));
		MvcResult result = mockMvc.perform(post("/api/auth/register")
						.contentType(MediaType.APPLICATION_JSON)
						.content(body))
				.andExpect(status().isCreated())
				.andReturn();
		JsonNode json = objectMapper.readTree(result.getResponse().getContentAsString());
		return json.get("token").asText();
	}

	@Test
	void invalidBearerTokenDoesNotBreakPublicEndpoints() throws Exception {
		mockMvc.perform(get("/api/events")
						.header("Authorization", "Bearer invalid.jwt.token"))
				.andExpect(status().isOk());
	}

	@Test
	void missingEventReturns404InsteadOf500() throws Exception {
		mockMvc.perform(get("/api/events/" + UUID.randomUUID()))
				.andExpect(status().isNotFound())
				.andExpect(jsonPath("$.message").exists());
	}

	@Test
	void hostCanCreateUpdateTicketAndCancelEventProperly() throws Exception {
		LocalDateTime regEnd = LocalDateTime.now().plusDays(5).withNano(0);
		LocalDateTime eventDate = LocalDateTime.now().plusDays(10).withNano(0);

		String createEventBody = objectMapper.writeValueAsString(Map.ofEntries(
				Map.entry("eventName", "Nexus Tech Summit"),
				Map.entry("description", "A comprehensive summit for software architects and engineers."),
				Map.entry("eventDate", eventDate.toString()),
				Map.entry("registrationEndDate", regEnd.toString()),
				Map.entry("addressLine1", "100 Main St"),
				Map.entry("city", "Austin"),
				Map.entry("state", "TX"),
				Map.entry("zipCode", "78701"),
				Map.entry("country", "USA"),
				Map.entry("locationDetails", "Hall B"),
				Map.entry("contactEmail", "events@nexus.dev"),
				Map.entry("contactPhone", "555-0100")
		));

		MvcResult createRes = mockMvc.perform(post("/api/host/events")
						.header("Authorization", "Bearer " + hostToken)
						.contentType(MediaType.APPLICATION_JSON)
						.content(createEventBody))
				.andExpect(status().isCreated())
				.andExpect(jsonPath("$.contactEmail").value("events@nexus.dev"))
				.andReturn();

		UUID eventId = UUID.fromString(objectMapper.readTree(createRes.getResponse().getContentAsString()).get("eventId").asText());

		// Create free ticket type
		String createTicketBody = objectMapper.writeValueAsString(Map.of(
				"name", "Community Pass",
				"price", 0,
				"totalQuantity", 10,
				"description", "Free entry"
		));
		MvcResult ticketRes = mockMvc.perform(post("/api/host/events/" + eventId + "/tickets")
						.header("Authorization", "Bearer " + hostToken)
						.contentType(MediaType.APPLICATION_JSON)
						.content(createTicketBody))
				.andExpect(status().isCreated())
				.andReturn();

		UUID ticketId = UUID.fromString(objectMapper.readTree(ticketRes.getResponse().getContentAsString()).get("ticketTypeId").asText());

		// Verify previously broken PUT ticket endpoint now works for HOST
		String updateTicketBody = objectMapper.writeValueAsString(Map.of(
				"name", "Community Pass Updated",
				"price", 0,
				"totalQuantity", 15
		));
		mockMvc.perform(put("/api/host/events/" + eventId + "/tickets/" + ticketId)
						.header("Authorization", "Bearer " + hostToken)
						.contentType(MediaType.APPLICATION_JSON)
						.content(updateTicketBody))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.name").value("Community Pass Updated"));

		// Customer books 2 free tickets -> should immediately complete
		String orderBody = objectMapper.writeValueAsString(Map.of(
				"eventId", eventId,
				"lineItems", java.util.List.of(Map.of("ticketTypeId", ticketId, "quantity", 2))
		));
		mockMvc.perform(post("/api/orders")
						.header("Authorization", "Bearer " + customerToken)
						.contentType(MediaType.APPLICATION_JSON)
						.content(orderBody))
				.andExpect(status().isCreated())
				.andExpect(jsonPath("$.status").value("COMPLETED"));

		// Host cannot reduce totalQuantity below soldQuantity (2)
		String invalidQtyBody = objectMapper.writeValueAsString(Map.of("totalQuantity", 1));
		mockMvc.perform(put("/api/host/events/" + eventId + "/tickets/" + ticketId)
						.header("Authorization", "Bearer " + hostToken)
						.contentType(MediaType.APPLICATION_JSON)
						.content(invalidQtyBody))
				.andExpect(status().isBadRequest());

		// Customer submits a review -> public review must expose username, NOT email
		String reviewBody = objectMapper.writeValueAsString(Map.of(
				"rating", 5,
				"comment", "Fantastic event!"
		));
		mockMvc.perform(post("/api/events/" + eventId + "/reviews")
						.header("Authorization", "Bearer " + customerToken)
						.contentType(MediaType.APPLICATION_JSON)
						.content(reviewBody))
				.andExpect(status().isCreated())
				.andExpect(jsonPath("$.customerUsername").value("cust_user"));

		// Duplicate review should be rejected with 409 Conflict
		mockMvc.perform(post("/api/events/" + eventId + "/reviews")
						.header("Authorization", "Bearer " + customerToken)
						.contentType(MediaType.APPLICATION_JSON)
						.content(reviewBody))
				.andExpect(status().isConflict());

		// Duplicate line-item integer overflow attack must be rejected with 400
		String overflowOrderBody = objectMapper.writeValueAsString(Map.of(
				"eventId", eventId,
				"lineItems", java.util.List.of(
						Map.of("ticketTypeId", ticketId, "quantity", Integer.MAX_VALUE),
						Map.of("ticketTypeId", ticketId, "quantity", Integer.MAX_VALUE)
				)
		));
		mockMvc.perform(post("/api/orders")
						.header("Authorization", "Bearer " + customerToken)
						.contentType(MediaType.APPLICATION_JSON)
						.content(overflowOrderBody))
				.andExpect(status().isBadRequest());

		// Host cancels event -> status MUST become CANCELLED
		mockMvc.perform(delete("/api/host/events/" + eventId)
						.header("Authorization", "Bearer " + hostToken))
				.andExpect(status().isNoContent());

		Event cancelled = eventRepository.findById(eventId).orElseThrow();
		assertThat(cancelled.getStatus()).isEqualTo(EventStatus.CANCELLED);
	}
}
