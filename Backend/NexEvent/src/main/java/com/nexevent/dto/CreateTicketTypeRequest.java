package com.nexevent.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;

@Getter
@Setter
public class CreateTicketTypeRequest {

    @NotBlank(message = "Ticket type name is required (e.g., 'General Admission', 'VIP').")
    private String name;

    @NotNull(message = "Price is required.")
    @Min(value = 0, message = "Price cannot be negative.")
    private BigDecimal price;

    @NotNull(message = "Total quantity is required.")
    @Min(value = 1, message = "Total quantity must be at least 1.")
    private Integer totalQuantity;

    private String description;
}