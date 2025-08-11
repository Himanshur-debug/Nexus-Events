package com.nexevent.service;

import com.nexevent.dto.AttendeeDto;
import com.nexevent.dto.CreateEventRequest;
import com.nexevent.dto.EventDto;
import com.nexevent.dto.EventImageDto;
import com.nexevent.dto.UpdateEventRequest;
import com.nexevent.entities.User;

import java.util.List;
import java.util.UUID;

import org.springframework.web.multipart.MultipartFile;

public interface EventService {

    EventDto createEvent(CreateEventRequest request, User host);

    EventDto getEventById(UUID eventId);

    List<EventDto> getAllUpcomingEvents();

    EventDto updateEvent(UUID eventId, UpdateEventRequest request, User currentUser);

    void cancelEvent(UUID eventId, User currentUser);

    EventImageDto uploadEventImage(UUID eventId, MultipartFile file, User currentUser);

    EventDto getHostEventById(UUID eventId, User currentUser);

    List<EventDto> getEventsByHost(User host);

    List<AttendeeDto> getAttendeesForEvent(UUID eventId, User currentUser);

    List<EventImageDto> getImagesForEvent(UUID eventId);

    void deleteEventImage(UUID eventId, UUID imageId, User currentUser);

}
