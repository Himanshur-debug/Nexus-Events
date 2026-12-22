package com.nexevent.dto;

import jakarta.validation.constraints.Email;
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

    @Size(min = 20, max = 5000, message = "Description must be between 20 and 5000 characters long.")
    private String description;

    @Future(message = "Event date must be in the future.")
    private LocalDateTime eventDate;

    @Future(message = "Registration end date must be in the future.")
    private LocalDateTime registrationEndDate;

    @Size(max = 255, message = "Address line 1 must not exceed 255 characters.")
    private String addressLine1;

    @Size(max = 255, message = "Address line 2 must not exceed 255 characters.")
    private String addressLine2;

    @Size(max = 100, message = "City must not exceed 100 characters.")
    private String city;

    @Size(max = 100, message = "State must not exceed 100 characters.")
    private String state;

    @Size(max = 20, message = "Zip code must not exceed 20 characters.")
    private String zipCode;

    @Size(max = 100, message = "Country must not exceed 100 characters.")
    private String country;

    @Size(max = 255, message = "Location details must not exceed 255 characters.")
    private String locationDetails;

    @Email(message = "Please provide a valid contact email address.")
    @Size(max = 255, message = "Contact email must not exceed 255 characters.")
    private String contactEmail;

    @Size(max = 30, message = "Contact phone must not exceed 30 characters.")
    private String contactPhone;
}