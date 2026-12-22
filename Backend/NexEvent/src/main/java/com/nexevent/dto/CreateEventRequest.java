package com.nexevent.dto;

import jakarta.validation.constraints.Email;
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
    @Size(min = 20, max = 5000, message = "Description must be between 20 and 5000 characters long.")
    private String description;

    @NotNull(message = "Event date and time are required.")
    @Future(message = "Event date must be in the future.")
    private LocalDateTime eventDate;

    @NotNull(message = "Registration end date is required.")
    @Future(message = "Registration end date must be in the future.")
    private LocalDateTime registrationEndDate;

    @NotBlank(message = "Address line 1 is required.")
    @Size(max = 255, message = "Address line 1 must not exceed 255 characters.")
    private String addressLine1;

    @Size(max = 255, message = "Address line 2 must not exceed 255 characters.")
    private String addressLine2;

    @NotBlank(message = "City is required.")
    @Size(max = 100, message = "City must not exceed 100 characters.")
    private String city;

    @NotBlank(message = "State is required.")
    @Size(max = 100, message = "State must not exceed 100 characters.")
    private String state;

    @NotBlank(message = "Zip code is required.")
    @Size(max = 20, message = "Zip code must not exceed 20 characters.")
    private String zipCode;

    @NotBlank(message = "Country is required.")
    @Size(max = 100, message = "Country must not exceed 100 characters.")
    private String country;

    @NotBlank(message = "Location details are required.")
    @Size(max = 255, message = "Location details must not exceed 255 characters.")
    private String locationDetails;

    @NotBlank(message = "Contact email is required.")
    @Email(message = "Please provide a valid contact email address.")
    @Size(max = 255, message = "Contact email must not exceed 255 characters.")
    private String contactEmail;

    @NotBlank(message = "Contact phone is required.")
    @Size(max = 30, message = "Contact phone must not exceed 30 characters.")
    private String contactPhone;
}
