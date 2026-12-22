package com.nexevent.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;

@Getter
@Setter
public class UpdateTicketTypeRequest {

    @Size(min = 1, max = 100, message = "Ticket name must be between 1 and 100 characters.")
    private String name;

    @Min(value = 0, message = "Price cannot be negative.")
    private BigDecimal price;

    @Min(value = 1, message = "Total quantity must be at least 1.")
    private Integer totalQuantity;

    @Size(max = 1000, message = "Description must not exceed 1000 characters.")
    private String description;
}
