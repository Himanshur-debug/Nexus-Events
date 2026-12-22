package com.nexevent.service.impl;

import com.nexevent.custom_exception.ApiException;
import com.nexevent.custom_exception.ResourceNotFoundException;
import com.nexevent.custom_exception.UnauthorizedAccessException;
import com.nexevent.dao.EventImageRepository;
import com.nexevent.dao.EventRepository;
import com.nexevent.dao.OrderRepository;
import com.nexevent.dao.TicketTypeRepository;
import com.nexevent.dto.AttendeeDto;
import com.nexevent.dto.CreateEventRequest;
import com.nexevent.dto.EventDto;
import com.nexevent.dto.EventImageDto;
import com.nexevent.dto.UpdateEventRequest;
import com.nexevent.entities.Event;
import com.nexevent.entities.EventImage;
import com.nexevent.entities.Order;
import com.nexevent.entities.TicketPurchase;
import com.nexevent.entities.TicketType;
import com.nexevent.entities.User;
import com.nexevent.enums.EventStatus;
import com.nexevent.enums.OrderStatus;
import com.nexevent.mapper.EventImageMapper;
import com.nexevent.mapper.EventMapper;
import com.nexevent.service.EmailService;
import com.nexevent.service.EventService;
import com.nexevent.service.FileStorageService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class EventServiceImpl implements EventService {

    private final EventRepository eventRepository;
    private final EventMapper eventMapper;
    private final OrderRepository orderRepository;
    private final TicketTypeRepository ticketTypeRepository;
    private final EmailService emailService;
    private final FileStorageService fileStorageService;
    private final EventImageRepository eventImageRepository;
    private final EventImageMapper eventImageMapper;

    @Override
    @Transactional
    public EventDto createEvent(CreateEventRequest request, User host) {
        if (!request.getRegistrationEndDate().isBefore(request.getEventDate())) {
            throw new ApiException("Registration end date must be earlier than the event date.");
        }

        Event newEvent = eventMapper.toEvent(request);
        newEvent.setHost(host);
        newEvent.setStatus(EventStatus.UPCOMING);
        Event savedEvent = eventRepository.save(newEvent);

        return eventMapper.toEventDto(savedEvent);
    }

    @Override
    @Transactional(readOnly = true)
    public EventDto getEventById(UUID eventId) {
        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new ResourceNotFoundException("Event not found with ID: " + eventId));

        return eventMapper.toEventDto(event);
    }

    @Override
    @Transactional(readOnly = true)
    public List<EventDto> getAllUpcomingEvents() {
        List<Event> publicEvents = eventRepository.findByStatusInOrderByEventDateAsc(
                List.of(EventStatus.UPCOMING, EventStatus.ACTIVE));

        return eventMapper.toEventDtoList(publicEvents);
    }

    @Override
    @Transactional
    public EventDto updateEvent(UUID eventId, UpdateEventRequest request, User currentUser) {
        Event eventToUpdate = eventRepository.findById(eventId)
                .orElseThrow(() -> new ResourceNotFoundException("Event not found with ID: " + eventId));

        if (!eventToUpdate.getHost().getUserId().equals(currentUser.getUserId())) {
            throw new UnauthorizedAccessException("You are not authorized to update this event.");
        }

        if (eventToUpdate.getStatus() == EventStatus.CANCELLED || eventToUpdate.getStatus() == EventStatus.COMPLETED) {
            throw new ApiException("Cannot update an event that is already " + eventToUpdate.getStatus() + ".");
        }

        if (request.getEventName() != null) {
            requireNonBlank(request.getEventName(), "Event name");
            eventToUpdate.setEventName(request.getEventName().trim());
        }
        if (request.getDescription() != null) {
            requireNonBlank(request.getDescription(), "Description");
            eventToUpdate.setDescription(request.getDescription().trim());
        }
        if (request.getEventDate() != null) {
            eventToUpdate.setEventDate(request.getEventDate());
        }
        if (request.getRegistrationEndDate() != null) {
            eventToUpdate.setRegistrationEndDate(request.getRegistrationEndDate());
        }

        if (eventToUpdate.getRegistrationEndDate() != null
                && eventToUpdate.getEventDate() != null
                && !eventToUpdate.getRegistrationEndDate().isBefore(eventToUpdate.getEventDate())) {
            throw new ApiException("Registration end date must be earlier than the event date.");
        }

        if (request.getAddressLine1() != null) {
            requireNonBlank(request.getAddressLine1(), "Address line 1");
            eventToUpdate.setAddressLine1(request.getAddressLine1().trim());
        }
        if (request.getAddressLine2() != null) {
            eventToUpdate.setAddressLine2(request.getAddressLine2().trim());
        }
        if (request.getCity() != null) {
            requireNonBlank(request.getCity(), "City");
            eventToUpdate.setCity(request.getCity().trim());
        }
        if (request.getState() != null) {
            requireNonBlank(request.getState(), "State");
            eventToUpdate.setState(request.getState().trim());
        }
        if (request.getZipCode() != null) {
            requireNonBlank(request.getZipCode(), "Zip code");
            eventToUpdate.setZipCode(request.getZipCode().trim());
        }
        if (request.getCountry() != null) {
            requireNonBlank(request.getCountry(), "Country");
            eventToUpdate.setCountry(request.getCountry().trim());
        }
        if (request.getLocationDetails() != null) {
            requireNonBlank(request.getLocationDetails(), "Location details");
            eventToUpdate.setLocationDetails(request.getLocationDetails().trim());
        }
        if (request.getContactEmail() != null) {
            requireNonBlank(request.getContactEmail(), "Contact email");
            eventToUpdate.setContactEmail(request.getContactEmail().trim());
        }
        if (request.getContactPhone() != null) {
            requireNonBlank(request.getContactPhone(), "Contact phone");
            eventToUpdate.setContactPhone(request.getContactPhone().trim());
        }

        Event savedEvent = eventRepository.save(eventToUpdate);
        return eventMapper.toEventDto(savedEvent);
    }

    @Override
    @Transactional
    public void cancelEvent(UUID eventId, User currentUser) {
        Event eventToCancel = eventRepository.findById(eventId)
                .orElseThrow(() -> new ResourceNotFoundException("Event not found with ID: " + eventId));

        if (!eventToCancel.getHost().getUserId().equals(currentUser.getUserId())) {
            throw new UnauthorizedAccessException("You are not authorized to cancel this event.");
        }

        if (eventToCancel.getStatus() == EventStatus.CANCELLED) {
            throw new IllegalStateException("This event is already cancelled.");
        }
        if (eventToCancel.getStatus() == EventStatus.COMPLETED) {
            throw new IllegalStateException("Cannot cancel an event that has already completed.");
        }

        eventToCancel.setStatus(EventStatus.CANCELLED);
        eventRepository.save(eventToCancel);

        // Cancel pending orders and release their reserved ticket inventory under pessimistic locks
        List<Order> pendingOrders = orderRepository.findByEventAndStatusWithDetails(eventToCancel, OrderStatus.PENDING);
        java.util.Map<UUID, Integer> quantitiesToRelease = new java.util.TreeMap<>();
        for (Order pendingOrder : pendingOrders) {
            pendingOrder.setStatus(OrderStatus.CANCELLED);
            for (TicketPurchase purchase : pendingOrder.getTicketPurchases()) {
                quantitiesToRelease.merge(
                        purchase.getTicketType().getTicketTypeId(),
                        purchase.getQuantity(),
                        Integer::sum);
            }
            orderRepository.save(pendingOrder);
        }
        for (java.util.Map.Entry<UUID, Integer> entry : quantitiesToRelease.entrySet()) {
            ticketTypeRepository.findByIdForUpdate(entry.getKey()).ifPresent(ticketType -> {
                int updatedSold = Math.max(0, ticketType.getSoldQuantity() - entry.getValue());
                ticketType.setSoldQuantity(updatedSold);
                ticketTypeRepository.save(ticketType);
            });
        }

        // Notify unique attendees with completed orders
        List<Order> completedOrders = orderRepository.findByEventAndStatusWithDetails(eventToCancel, OrderStatus.COMPLETED);
        Set<String> attendeeEmails = completedOrders.stream()
                .map(order -> order.getCustomer().getEmail())
                .collect(Collectors.toSet());

        if (!attendeeEmails.isEmpty()) {
            String subject = "Event Cancellation Notice: " + eventToCancel.getEventName();
            String text = "Dear Customer,\n\n"
                    + "We regret to inform you that the event '" + eventToCancel.getEventName() + "' scheduled for "
                    + eventToCancel.getEventDate().toLocalDate() + " has been cancelled.\n\n"
                    + "Information regarding refunds will be sent in a separate email shortly.\n\n"
                    + "We apologize for any inconvenience this may cause.\n\n"
                    + "Best regards,\nThe NexEvent Team";

            for (String email : attendeeEmails) {
                emailService.sendSimpleMessage(email, subject, text);
            }
        }
    }

    @Override
    @Transactional
    public EventImageDto uploadEventImage(UUID eventId, MultipartFile file, User currentUser) {
        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new ResourceNotFoundException("Event not found with ID: " + eventId));

        if (!event.getHost().getUserId().equals(currentUser.getUserId())) {
            throw new UnauthorizedAccessException("You are not authorized to upload images for this event.");
        }

        String imageUrl = fileStorageService.uploadFile(file);

        EventImage eventImage = new EventImage();
        eventImage.setEvent(event);
        eventImage.setImageUrl(imageUrl);
        eventImage.setUploadDate(LocalDateTime.now());
        eventImage.setDescription(file.getOriginalFilename());

        EventImage savedImage = eventImageRepository.save(eventImage);
        return eventImageMapper.toEventImageDto(savedImage);
    }

    @Override
    @Transactional(readOnly = true)
    public EventDto getHostEventById(UUID eventId, User currentUser) {
        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new ResourceNotFoundException("Event not found with ID: " + eventId));

        if (!event.getHost().getUserId().equals(currentUser.getUserId())) {
            throw new UnauthorizedAccessException("You are not authorized to view this event's details.");
        }

        return eventMapper.toEventDto(event);
    }

    @Override
    @Transactional(readOnly = true)
    public List<EventDto> getEventsByHost(User host) {
        List<Event> events = eventRepository.findByHost(host);
        return eventMapper.toEventDtoList(events);
    }

    @Override
    @Transactional(readOnly = true)
    public List<AttendeeDto> getAttendeesForEvent(UUID eventId, User currentUser) {
        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new ResourceNotFoundException("Event not found with ID: " + eventId));

        if (!event.getHost().getUserId().equals(currentUser.getUserId())) {
            throw new UnauthorizedAccessException("You are not authorized to view attendees for this event.");
        }

        List<Order> completedOrders = orderRepository.findByEventAndStatusWithDetails(event, OrderStatus.COMPLETED);

        return completedOrders.stream()
                .flatMap(order -> order.getTicketPurchases().stream())
                .map(purchase -> {
                    AttendeeDto dto = new AttendeeDto();
                    dto.setTicketPurchaseId(purchase.getTicketPurchaseId());
                    User customer = purchase.getOrder().getCustomer();
                    dto.setCustomerName(customer.getFirstName() + " " + customer.getLastName());
                    dto.setCustomerEmail(customer.getEmail());
                    dto.setTicketTypeName(purchase.getTicketType().getName());
                    dto.setQuantity(purchase.getQuantity());
                    return dto;
                })
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<EventImageDto> getImagesForEvent(UUID eventId) {
        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new ResourceNotFoundException("Event not found with ID: " + eventId));

        List<EventImage> images = eventImageRepository.findByEvent(event);

        return images.stream()
                .map(eventImageMapper::toEventImageDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public void deleteEventImage(UUID eventId, UUID imageId, User currentUser) {
        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new ResourceNotFoundException("Event not found with ID: " + eventId));

        if (!event.getHost().getUserId().equals(currentUser.getUserId())) {
            throw new UnauthorizedAccessException("You are not authorized to modify this event.");
        }

        EventImage image = eventImageRepository.findById(imageId)
                .orElseThrow(() -> new ResourceNotFoundException("Image not found with ID: " + imageId));

        if (!image.getEvent().getEventId().equals(eventId)) {
            throw new ApiException("Image does not belong to the specified event.");
        }

        String imageUrl = image.getImageUrl();
        eventImageRepository.delete(image);
        fileStorageService.deleteFile(imageUrl);
    }

    private void requireNonBlank(String value, String fieldName) {
        if (value.isBlank()) {
            throw new ApiException(fieldName + " cannot be blank.");
        }
    }
}