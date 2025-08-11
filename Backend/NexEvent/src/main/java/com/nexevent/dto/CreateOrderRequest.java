package com.nexevent.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

import java.util.List;
import java.util.UUID;

@Getter
@Setter
public class CreateOrderRequest {

    @NotNull(message = "Event ID is required.")
    private UUID eventId;

    @NotEmpty(message = "Order must contain at least one ticket type.")
    @Valid
    private List<OrderLineItemRequest> lineItems;
}