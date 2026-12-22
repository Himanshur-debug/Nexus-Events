package com.nexevent.service.impl;

import com.nexevent.custom_exception.ApiException;
import com.nexevent.custom_exception.ResourceNotFoundException;
import com.nexevent.custom_exception.UnauthorizedAccessException;
import com.nexevent.dao.EventRepository;
import com.nexevent.dao.OrderRepository;
import com.nexevent.dao.TicketTypeRepository;
import com.nexevent.dto.CreateOrderRequest;
import com.nexevent.dto.OrderDetailDto;
import com.nexevent.dto.OrderDto;
import com.nexevent.dto.OrderLineItemRequest;
import com.nexevent.entities.Event;
import com.nexevent.entities.Order;
import com.nexevent.entities.TicketPurchase;
import com.nexevent.entities.TicketType;
import com.nexevent.entities.User;
import com.nexevent.enums.EventStatus;
import com.nexevent.enums.OrderStatus;
import com.nexevent.mapper.OrderMapper;
import com.nexevent.service.EmailService;
import com.nexevent.service.OrderService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.TreeMap;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class OrderServiceImpl implements OrderService {

    private final OrderRepository orderRepository;
    private final EventRepository eventRepository;
    private final TicketTypeRepository ticketTypeRepository;
    private final OrderMapper orderMapper;
    private final EmailService emailService;

    @Override
    @Transactional
    public OrderDto createOrder(CreateOrderRequest request, User customer) {
        Event event = eventRepository.findById(request.getEventId())
                .orElseThrow(() -> new ResourceNotFoundException("Event not found with ID: " + request.getEventId()));

        if (event.getStatus() != EventStatus.UPCOMING && event.getStatus() != EventStatus.ACTIVE) {
            throw new ApiException("Tickets cannot be purchased for an event with status: " + event.getStatus());
        }

        LocalDateTime now = LocalDateTime.now();
        if (event.getRegistrationEndDate() != null && now.isAfter(event.getRegistrationEndDate())) {
            throw new ApiException("Registration for this event has closed.");
        }
        if (event.getEventDate() != null && now.isAfter(event.getEventDate())) {
            throw new ApiException("This event has already started or ended.");
        }

        // Aggregate duplicate ticketTypeIds with overflow protection and sort by UUID for deadlock-free locking
        Map<UUID, Integer> requestedQuantities = new TreeMap<>();
        for (OrderLineItemRequest item : request.getLineItems()) {
            if (item.getTicketTypeId() == null || item.getQuantity() == null || item.getQuantity() < 1) {
                throw new ApiException("Each ticket line item must specify a valid ticket type and quantity of at least 1.");
            }
            try {
                requestedQuantities.merge(item.getTicketTypeId(), item.getQuantity(), Math::addExact);
            } catch (ArithmeticException ex) {
                throw new ApiException("Requested ticket quantity is too large.");
            }
        }

        Order newOrder = new Order();
        newOrder.setCustomer(customer);
        newOrder.setEvent(event);
        newOrder.setOrderDate(now);
        newOrder.setStatus(OrderStatus.PENDING);

        BigDecimal totalOrderAmount = BigDecimal.ZERO;
        Set<TicketPurchase> ticketPurchases = new HashSet<>();

        for (Map.Entry<UUID, Integer> entry : requestedQuantities.entrySet()) {
            UUID ticketTypeId = entry.getKey();
            int quantity = entry.getValue();

            TicketType ticketType = ticketTypeRepository.findByIdForUpdate(ticketTypeId)
                    .orElseThrow(() -> new ResourceNotFoundException(
                            "TicketType not found with ID: " + ticketTypeId));

            if (!ticketType.getEvent().getEventId().equals(event.getEventId())) {
                throw new ApiException("TicketType with ID " + ticketTypeId + " does not belong to event "
                        + event.getEventId());
            }

            int available = ticketType.getTotalQuantity() - ticketType.getSoldQuantity();
            if (available < quantity) {
                throw new ApiException("Not enough tickets available for '" + ticketType.getName()
                        + "'. Remaining: " + Math.max(0, available));
            }

            TicketPurchase purchase = new TicketPurchase();
            purchase.setOrder(newOrder);
            purchase.setTicketType(ticketType);
            purchase.setQuantity(quantity);
            purchase.setUnitPriceAtPurchase(ticketType.getPrice());
            purchase.setTotalLineItemPrice(ticketType.getPrice().multiply(BigDecimal.valueOf(quantity)));
            purchase.setTicketCode(UUID.randomUUID().toString());

            ticketPurchases.add(purchase);
            totalOrderAmount = totalOrderAmount.add(purchase.getTotalLineItemPrice());
            ticketType.setSoldQuantity(ticketType.getSoldQuantity() + quantity);
            ticketTypeRepository.save(ticketType);
        }

        newOrder.setTotalAmount(totalOrderAmount);
        newOrder.setTicketPurchases(ticketPurchases);

        boolean isFreeOrder = totalOrderAmount.compareTo(BigDecimal.ZERO) == 0;
        if (isFreeOrder) {
            newOrder.setStatus(OrderStatus.COMPLETED);
        }

        Order savedOrder = orderRepository.save(newOrder);

        if (isFreeOrder) {
            String subject = "Your NexEvent Registration Confirmation (ID: " + savedOrder.getOrderId() + ")";
            String text = "Hi " + customer.getFirstName() + ",\n\n"
                    + "Your free ticket registration for '" + event.getEventName() + "' is confirmed!\n\n"
                    + "You can view your tickets anytime in your account dashboard.\n\n"
                    + "Thank you for using NexEvent!";
            emailService.sendSimpleMessage(customer.getEmail(), subject, text);
        }

        return orderMapper.toOrderDto(savedOrder);
    }

    @Override
    @Transactional(readOnly = true)
    public List<OrderDto> getOrdersForCustomer(User customer) {
        List<Order> orders = orderRepository.findByCustomerOrderByOrderDateDesc(customer);
        return orderMapper.toOrderDtoList(orders);
    }

    @Override
    @Transactional(readOnly = true)
    public OrderDetailDto getOrderDetails(UUID orderId, User customer) {
        Order order = orderRepository.findByIdWithDetails(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with ID: " + orderId));

        if (!order.getCustomer().getUserId().equals(customer.getUserId())) {
            throw new UnauthorizedAccessException("You are not authorized to view this order.");
        }

        return orderMapper.toOrderDetailDto(order);
    }
}