package com.nexevent.entities;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.util.UUID;

@Entity
@Table(name = "ticket_purchases")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class TicketPurchase {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID ticketPurchaseId;

    @Column(nullable = false)
    private Integer quantity;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal unitPriceAtPurchase;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal totalLineItemPrice;

    @Column(unique = true, nullable = false)
    private String ticketCode;

    private String attendeeName;

    private String attendeeEmail;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "order_id", nullable = false)
    private Order order;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "ticket_type_id", nullable = false)
    private TicketType ticketType;
}
