package com.nexevent.dto;

import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
public class CreateEventRequest {

    @NotBlank(message = "Event name is required.")
    @Size(min = 3, max = 100, message = "Event name must be between 3 and 100 characters.")
    private String eventName;

    @NotBlank(message = "Description is required.")
    @Size(min = 20, message = "Description must be at least 20 characters long.")
    private String description;

    @NotNull(message = "Event date and time are required.")
    @Future(message = "Event date must be in the future.")
    private LocalDateTime eventDate;

    @NotNull(message = "Registration end date is required.")
    @Future(message = "Registration end date must be in the future.")
    private LocalDateTime registrationEndDate;

    @NotBlank(message = "Address line 1 is required.")
    private String addressLine1;

    private String addressLine2;
    @NotBlank(message = "City is required.")
    private String city;

    @NotBlank(message = "State is required.")
    private String state;

    @NotBlank(message = "Zip code is required.")
    private String zipCode;

    @NotBlank(message = "Country is required.")
    private String country;

    @NotBlank(message = "Location details are required.")
    private String locationDetails;

    @NotBlank(message = "Contact email is required.")
    private String contactEmail;

    @NotBlank(message = "Contact phone is required.")
    private String contactPhone;
}
