package com.nexevent.dto;

import com.nexevent.enums.OrderStatus;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Getter
@Setter
public class OrderDetailDto {
    private UUID orderId;
    private UUID eventId;
    private String eventName;
    private BigDecimal totalAmount;
    private OrderStatus status;
    private LocalDateTime orderDate;
    private List<TicketPurchaseDto> ticketPurchases;
}