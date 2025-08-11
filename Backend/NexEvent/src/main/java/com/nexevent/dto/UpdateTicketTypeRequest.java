package com.nexevent.dto;

import jakarta.validation.constraints.Min;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;

@Getter
@Setter
public class UpdateTicketTypeRequest {

    private String name;

    @Min(value = 0, message = "Price cannot be negative.")
    private BigDecimal price;

    @Min(value = 1, message = "Total quantity must be at least 1.")
    private Integer totalQuantity;

    private String description;
}
