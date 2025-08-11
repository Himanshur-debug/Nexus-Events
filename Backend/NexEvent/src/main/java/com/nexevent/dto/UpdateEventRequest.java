package com.nexevent.dto;

import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
public class UpdateEventRequest {

    @Size(min = 3, max = 100, message = "Event name must be between 3 and 100 characters.")
    private String eventName;

    @Size(min = 20, message = "Description must be at least 20 characters long.")
    private String description;

    @Future(message = "Event date must be in the future.")
    private LocalDateTime eventDate;

    @Future(message = "Registration end date must be in the future.")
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
}