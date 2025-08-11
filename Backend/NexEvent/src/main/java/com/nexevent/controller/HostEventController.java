package com.nexevent.controller;

import com.nexevent.dto.AttendeeDto;
import com.nexevent.dto.CreateEventRequest;
import com.nexevent.dto.CreateTicketTypeRequest;
import com.nexevent.dto.EventDto;
import com.nexevent.dto.EventImageDto;
import com.nexevent.dto.TicketTypeDto;
import com.nexevent.dto.UpdateEventRequest;
import com.nexevent.dto.UpdateTicketTypeRequest;
import com.nexevent.entities.User;
import com.nexevent.service.EventService;
import com.nexevent.service.TicketTypeService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.http.MediaType;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/host/events")
@RequiredArgsConstructor
public class HostEventController {

    private final EventService eventService;
    private final TicketTypeService ticketTypeService;

    @PostMapping
    @PreAuthorize("hasRole('HOST')")
    public ResponseEntity<EventDto> createEvent(
            @Valid @RequestBody CreateEventRequest request,
            Authentication authentication) {
        User host = (User) authentication.getPrincipal();

        EventDto createdEvent = eventService.createEvent(request, host);

        return ResponseEntity.status(HttpStatus.CREATED).body(createdEvent);
    }
    
    @PostMapping("/{eventId}/tickets")
    @PreAuthorize("hasRole('HOST')")
    public ResponseEntity<TicketTypeDto> createTicketTypeForEvent(
            @PathVariable UUID eventId,
            @Valid @RequestBody CreateTicketTypeRequest request,
            Authentication authentication
    ) {
        User currentUser = (User) authentication.getPrincipal();
        TicketTypeDto createdTicketType = ticketTypeService.createTicketType(eventId, request, currentUser);
        return ResponseEntity.status(HttpStatus.CREATED).body(createdTicketType);
    }

    @PutMapping("/{eventId}")
    @PreAuthorize("hasRole('HOST')")
    public ResponseEntity<EventDto> updateEvent(
            @PathVariable UUID eventId,
            @Valid @RequestBody UpdateEventRequest request,
            Authentication authentication) {
        User currentUser = (User) authentication.getPrincipal();
        EventDto updatedEvent = eventService.updateEvent(eventId, request, currentUser);
        return ResponseEntity.ok(updatedEvent);
    }

    @DeleteMapping("/{eventId}")
    @PreAuthorize("hasRole('HOST')")
    public ResponseEntity<Void> cancelEvent(
            @PathVariable UUID eventId,
            Authentication authentication) {
        User currentUser = (User) authentication.getPrincipal();
        eventService.cancelEvent(eventId, currentUser);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{eventId}/tickets")
    @PreAuthorize("hasRole('HOST')")
    public ResponseEntity<List<TicketTypeDto>> getTicketTypesForEvent(
            @PathVariable UUID eventId,
            Authentication authentication) {
        User currentUser = (User) authentication.getPrincipal();
        List<TicketTypeDto> ticketTypes = ticketTypeService.getTicketTypesForEvent(eventId, currentUser);
        return ResponseEntity.ok(ticketTypes);
    }

    @PutMapping("/{eventId}/tickets/{ticketTypeId}")
    @PreAuthorize("hasAuthority('HOST')")
    public ResponseEntity<TicketTypeDto> updateTicketType(
            @PathVariable UUID eventId,
            @PathVariable UUID ticketTypeId,
            @Valid @RequestBody UpdateTicketTypeRequest request,
            Authentication authentication) {
        User currentUser = (User) authentication.getPrincipal();
        TicketTypeDto updatedDto = ticketTypeService.updateTicketType(eventId, ticketTypeId, request, currentUser);
        return ResponseEntity.ok(updatedDto);
    }

    @DeleteMapping("/{eventId}/tickets/{ticketTypeId}")
    @PreAuthorize("hasRole('HOST')")
    public ResponseEntity<Void> deleteTicketType(
            @PathVariable UUID eventId,
            @PathVariable UUID ticketTypeId,
            Authentication authentication) {
        User currentUser = (User) authentication.getPrincipal();
        ticketTypeService.deleteTicketType(eventId, ticketTypeId, currentUser);
        return ResponseEntity.noContent().build();
    }

    @PostMapping(value = "/{eventId}/images", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasRole('HOST')")
    public ResponseEntity<EventImageDto> uploadEventImage(
            @PathVariable UUID eventId,
            @RequestParam("file") MultipartFile file,
            Authentication authentication) {
        User currentUser = (User) authentication.getPrincipal();
        EventImageDto eventImageDto = eventService.uploadEventImage(eventId, file, currentUser);
        return ResponseEntity.status(HttpStatus.CREATED).body(eventImageDto);
    }

    @GetMapping("/{eventId}")
    @PreAuthorize("hasRole('HOST')")
    public ResponseEntity<EventDto> getMyEventById(
            @PathVariable UUID eventId,
            Authentication authentication) {
        User currentUser = (User) authentication.getPrincipal();
        EventDto event = eventService.getHostEventById(eventId, currentUser);
        return ResponseEntity.ok(event);
    }

    @GetMapping
    @PreAuthorize("hasRole('HOST')")
    public ResponseEntity<List<EventDto>> getMyEvents(Authentication authentication) {
        User currentUser = (User) authentication.getPrincipal();
        List<EventDto> events = eventService.getEventsByHost(currentUser);
        return ResponseEntity.ok(events);
    }

    @GetMapping("/{eventId}/attendees")
    @PreAuthorize("hasRole('HOST')")
    public ResponseEntity<List<AttendeeDto>> getEventAttendees(
            @PathVariable UUID eventId,
            Authentication authentication) {
        User currentUser = (User) authentication.getPrincipal();
        List<AttendeeDto> attendees = eventService.getAttendeesForEvent(eventId, currentUser);
        return ResponseEntity.ok(attendees);
    }

    @DeleteMapping("/{eventId}/images/{imageId}")
    @PreAuthorize("hasRole('HOST')")
    public ResponseEntity<Void> deleteEventImage(
            @PathVariable UUID eventId,
            @PathVariable UUID imageId,
            Authentication authentication) {
        User currentUser = (User) authentication.getPrincipal();
        eventService.deleteEventImage(eventId, imageId, currentUser);
        return ResponseEntity.noContent().build();
    }

}
