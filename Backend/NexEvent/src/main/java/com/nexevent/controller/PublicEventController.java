package com.nexevent.controller;

import com.nexevent.dto.EventDto;
import com.nexevent.dto.EventImageDto;
import com.nexevent.dto.TicketTypeDto;
import com.nexevent.service.EventService;
import com.nexevent.service.TicketTypeService;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/events")
@RequiredArgsConstructor
public class PublicEventController {

    private final EventService eventService;
    private final TicketTypeService ticketTypeService;

    @GetMapping
    public ResponseEntity<List<EventDto>> getAllUpcomingEvents() {
        List<EventDto> events = eventService.getAllUpcomingEvents();
        return ResponseEntity.ok(events);
    }

    @GetMapping("/{eventId}")
    public ResponseEntity<EventDto> getEventById(@PathVariable UUID eventId) {
        EventDto event = eventService.getEventById(eventId);
        return ResponseEntity.ok(event);
    }

    @GetMapping("/{eventId}/tickets")
    public ResponseEntity<List<TicketTypeDto>> getPublicTicketTypesForEvent(@PathVariable UUID eventId) {
        List<TicketTypeDto> ticketTypes = ticketTypeService.getPublicTicketTypesForEvent(eventId);
        return ResponseEntity.ok(ticketTypes);
    }

    @GetMapping("/{eventId}/images")
    public ResponseEntity<List<EventImageDto>> getPublicImagesForEvent(@PathVariable UUID eventId) {
        List<EventImageDto> images = eventService.getImagesForEvent(eventId);
        return ResponseEntity.ok(images);
    }
}
