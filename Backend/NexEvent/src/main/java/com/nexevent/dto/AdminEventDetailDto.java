package com.nexevent.dto;

import com.nexevent.enums.EventStatus;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.UUID;

@Getter
@Setter
public class AdminEventDetailDto {
    private UUID eventId;
    private String eventName;
    private String description;
    private LocalDateTime eventDate;
    private String city;
    private String state;
    private EventStatus status;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private UUID hostId;
    private String hostUsername;
}