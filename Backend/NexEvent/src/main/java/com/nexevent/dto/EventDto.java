package com.nexevent.dto;

import com.nexevent.enums.EventStatus;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.UUID;

@Getter
@Setter
public class EventDto {
    private UUID eventId;
    private String eventName;
    private String description;
    private LocalDateTime eventDate;
    private LocalDateTime registrationEndDate;
    private String addressLine1;
    private String addressLine2;
    private String city;
    private String state;
    private String zipCode;
    private String country;
    private String locationDetails;
    private String contactEmail;
    private String contactPhone;
    private EventStatus status;
}
