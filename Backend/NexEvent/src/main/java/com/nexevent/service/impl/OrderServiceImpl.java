package com.nexevent.service.impl;

import com.nexevent.custom_exception.ApiException;
import com.nexevent.custom_exception.ResourceNotFoundException;
import com.nexevent.custom_exception.UnauthorizedAccessException;
import com.nexevent.dao.EventRepository;
import com.nexevent.dao.OrderRepository;
import com.nexevent.dao.TicketTypeRepository;
import com.nexevent.dto.CreateOrderRequest;
import com.nexevent.dto.OrderDto;
import com.nexevent.dto.OrderLineItemRequest;
import com.nexevent.dto.TicketPurchaseDto;
import com.nexevent.entities.Event;
import com.nexevent.entities.Order;
import com.nexevent.entities.TicketPurchase;
import com.nexevent.entities.TicketType;
import com.nexevent.entities.User;
import com.nexevent.enums.OrderStatus;
import com.nexevent.mapper.OrderMapper;
import com.nexevent.service.OrderService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.nexevent.dto.OrderDetailDto;

import java.util.List;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class OrderServiceImpl implements OrderService {

    private final OrderRepository orderRepository;
    private final EventRepository eventRepository;
    private final TicketTypeRepository ticketTypeRepository;
    private final OrderMapper orderMapper;

    @Override
    @Transactional
    public OrderDto createOrder(CreateOrderRequest request, User customer) {
        Event event = eventRepository.findById(request.getEventId())
                .orElseThrow(() -> new ResourceNotFoundException("Event not found with ID: " + request.getEventId()));

        Order newOrder = new Order();
        newOrder.setCustomer(customer);
        newOrder.setEvent(event);
        newOrder.setOrderDate(LocalDateTime.now());
        newOrder.setStatus(OrderStatus.PENDING);

        BigDecimal totalOrderAmount = BigDecimal.ZERO;
        Set<TicketPurchase> ticketPurchases = new HashSet<>();

        for (OrderLineItemRequest item : request.getLineItems()) {
            TicketType ticketType = ticketTypeRepository.findById(item.getTicketTypeId())
                    .orElseThrow(() -> new ResourceNotFoundException(
                            "TicketType not found with ID: " + item.getTicketTypeId()));

            if (!ticketType.getEvent().getEventId().equals(event.getEventId())) {
                throw new ApiException("TicketType with ID " + item.getTicketTypeId() + " does not belong to event "
                        + event.getEventId());
            }

            if (ticketType.getTotalQuantity() - ticketType.getSoldQuantity() < item.getQuantity()) {
                throw new ApiException("Not enough tickets available for '" + ticketType.getName() + "'.");
            }

            TicketPurchase purchase = new TicketPurchase();
            purchase.setOrder(newOrder);
            purchase.setTicketType(ticketType);
            purchase.setQuantity(item.getQuantity());
            purchase.setUnitPriceAtPurchase(ticketType.getPrice());
            purchase.setTotalLineItemPrice(ticketType.getPrice().multiply(new BigDecimal(item.getQuantity())));
            purchase.setTicketCode(UUID.randomUUID().toString());

            ticketPurchases.add(purchase);
            totalOrderAmount = totalOrderAmount.add(purchase.getTotalLineItemPrice());
            ticketType.setSoldQuantity(ticketType.getSoldQuantity() + item.getQuantity());
            ticketTypeRepository.save(ticketType);
        }

        newOrder.setTotalAmount(totalOrderAmount);
        newOrder.setTicketPurchases(ticketPurchases);

        Order savedOrder = orderRepository.save(newOrder);
        return orderMapper.toOrderDto(savedOrder);
    }

    @Override
    @Transactional(readOnly = true)
    public List<OrderDto> getOrdersForCustomer(User customer) {
        List<Order> orders = orderRepository.findByCustomer(customer);

        return orders.stream()
                .map(orderMapper::toOrderDto).collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public OrderDetailDto getOrderDetails(UUID orderId, User customer) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with ID: " + orderId));

        if (!order.getCustomer().getUserId().equals(customer.getUserId())) {
            throw new UnauthorizedAccessException("You are not authorized to view this order.");
        }

        OrderDetailDto dto = new OrderDetailDto();
        dto.setOrderId(order.getOrderId());
        dto.setEventId(order.getEvent().getEventId());
        dto.setEventName(order.getEvent().getEventName());
        dto.setTotalAmount(order.getTotalAmount());
        dto.setStatus(order.getStatus());
        dto.setOrderDate(order.getOrderDate());

        List<TicketPurchaseDto> ticketDtos = order.getTicketPurchases().stream()
                .map(purchase -> {
                    TicketPurchaseDto ticketDto = new TicketPurchaseDto();
                    ticketDto.setTicketPurchaseId(purchase.getTicketPurchaseId());
                    ticketDto.setTicketTypeName(purchase.getTicketType().getName());
                    ticketDto.setQuantity(purchase.getQuantity());
                    ticketDto.setUnitPriceAtPurchase(purchase.getUnitPriceAtPurchase());
                    ticketDto.setTicketCode(purchase.getTicketCode());
                    return ticketDto;
                })
                .collect(Collectors.toList());

        dto.setTicketPurchases(ticketDtos);

        return dto;
    }
}