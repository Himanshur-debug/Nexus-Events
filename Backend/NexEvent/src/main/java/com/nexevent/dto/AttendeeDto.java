package com.nexevent.dto;

import lombok.Getter;
import lombok.Setter;

import java.util.UUID;

@Getter
@Setter
public class AttendeeDto {
    private UUID ticketPurchaseId;
    private String customerName;
    private String customerEmail;
    private String ticketTypeName;
    private Integer quantity;
}