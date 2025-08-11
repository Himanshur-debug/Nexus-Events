package com.nexevent.dto;

import com.nexevent.enums.EventStatus;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class UpdateEventStatusRequest {

    @NotNull(message = "Event status cannot be null.")
    private EventStatus status;
}