package com.nexevent.service.impl;

import com.nexevent.custom_exception.ApiException;
import com.nexevent.custom_exception.ResourceNotFoundException;
import com.nexevent.custom_exception.UnauthorizedAccessException;
import com.nexevent.dao.EventImageRepository;
import com.nexevent.dao.EventRepository;
import com.nexevent.dao.OrderRepository;
import com.nexevent.dto.AttendeeDto;
import com.nexevent.dto.CreateEventRequest;
import com.nexevent.dto.EventDto;
import com.nexevent.dto.EventImageDto;
import com.nexevent.dto.UpdateEventRequest;
import com.nexevent.entities.Event;
import com.nexevent.entities.EventImage;
import com.nexevent.entities.Order;
import com.nexevent.entities.User;
import com.nexevent.enums.EventStatus;
import com.nexevent.enums.OrderStatus;
import com.nexevent.mapper.EventImageMapper;
import com.nexevent.mapper.EventMapper;
import com.nexevent.service.EmailService;
import com.nexevent.service.EventService;
import com.nexevent.service.FileStorageService;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class EventServiceImpl implements EventService {

    private final EventRepository eventRepository;
    private final EventMapper eventMapper;
    private final OrderRepository orderRepository;
    private final EmailService emailService;
    private final FileStorageService fileStorageService;
    private final EventImageRepository eventImageRepository;
    private final EventImageMapper eventImageMapper;

    @Override
    @Transactional
    public EventDto createEvent(CreateEventRequest request, User host) {
        Event newEvent = eventMapper.toEvent(request);

        newEvent.setHost(host);
        newEvent.setStatus(EventStatus.UPCOMING);
        Event savedEvent = eventRepository.save(newEvent);

        return eventMapper.toEventDto(savedEvent);
    }

    @Override
    @Transactional(readOnly = true)
    public EventDto getEventById(UUID eventId) {
        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new ResourceNotFoundException("Event not found with ID: " + eventId));

        return eventMapper.toEventDto(event);
    }

    @Override
    @Transactional(readOnly = true)
    public List<EventDto> getAllUpcomingEvents() {
        List<Event> upcomingEvents = eventRepository.findByStatus(EventStatus.UPCOMING);

        return eventMapper.toEventDtoList(upcomingEvents);
    }

    @Override
    @Transactional
    public EventDto updateEvent(UUID eventId, UpdateEventRequest request, User currentUser) {
        Event eventToUpdate = eventRepository.findById(eventId)
                .orElseThrow(() -> new ResourceNotFoundException("Event not found with ID: " + eventId));

        if (!eventToUpdate.getHost().getUserId().equals(currentUser.getUserId())) {
            throw new UnauthorizedAccessException("You are not authorized to update this event.");
        }

        if (request.getEventName() != null)
            eventToUpdate.setEventName(request.getEventName());
        if (request.getDescription() != null)
            eventToUpdate.setDescription(request.getDescription());
        if (request.getEventDate() != null)
            eventToUpdate.setEventDate(request.getEventDate());
        if (request.getRegistrationEndDate() != null)
            eventToUpdate.setRegistrationEndDate(request.getRegistrationEndDate());
        if (request.getAddressLine1() != null)
            eventToUpdate.setAddressLine1(request.getAddressLine1());
        if (request.getAddressLine2() != null)
            eventToUpdate.setAddressLine2(request.getAddressLine2());
        if (request.getCity() != null)
            eventToUpdate.setCity(request.getCity());
        if (request.getState() != null)
            eventToUpdate.setState(request.getState());
        if (request.getZipCode() != null)
            eventToUpdate.setZipCode(request.getZipCode());
        if (request.getCountry() != null)
            eventToUpdate.setCountry(request.getCountry());
        if (request.getLocationDetails() != null)
            eventToUpdate.setLocationDetails(request.getLocationDetails());
        if (request.getContactEmail() != null)
            eventToUpdate.setContactEmail(request.getContactEmail());
        if (request.getContactPhone() != null)
            eventToUpdate.setContactPhone(request.getContactPhone());

        Event savedEvent = eventRepository.save(eventToUpdate);

        return eventMapper.toEventDto(savedEvent);
    }

    @Override
    @Transactional
    public void cancelEvent(UUID eventId, User currentUser) {
        Event eventToCancel = eventRepository.findById(eventId)
                .orElseThrow(() -> new ResourceNotFoundException("Event not found with ID: " + eventId));

        if (!eventToCancel.getHost().getUserId().equals(currentUser.getUserId())) {
            throw new UnauthorizedAccessException("You are not authorized to cancel this event.");
        }

        List<Order> completedOrders = orderRepository.findByEventAndStatus(eventToCancel, OrderStatus.COMPLETED);

        eventRepository.save(eventToCancel);

        if (!completedOrders.isEmpty()) {
            String subject = "Event Cancellation Notice: " + eventToCancel.getEventName();
            String text = "Dear Customer,\n\n"
                    + "We regret to inform you that the event '" + eventToCancel.getEventName() + "' scheduled for "
                    + eventToCancel.getEventDate().toLocalDate() + " has been cancelled.\n\n"
                    + "Information regarding refunds will be sent in a separate email shortly.\n\n"
                    + "We apologize for any inconvenience this may cause.\n\n"
                    + "Best regards,\nThe NexEvent Team";

            for (Order order : completedOrders) {
                emailService.sendSimpleMessage(order.getCustomer().getEmail(), subject, text);
            }
        }
    }

    @Override
    @Transactional
    public EventImageDto uploadEventImage(UUID eventId, MultipartFile file, User currentUser) {
        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new com.nexevent.custom_exception.ResourceNotFoundException(
                        "Event not found with ID: " + eventId));

        if (!event.getHost().getUserId().equals(currentUser.getUserId())) {
            throw new com.nexevent.custom_exception.UnauthorizedAccessException(
                    "You are not authorized to upload images for this event.");
        }

        String imageUrl = fileStorageService.uploadFile(file);

        EventImage eventImage = new EventImage();
        eventImage.setEvent(event);
        eventImage.setImageUrl(imageUrl);
        eventImage.setUploadDate(LocalDateTime.now());
        eventImage.setDescription(file.getOriginalFilename());

        EventImage savedImage = eventImageRepository.save(eventImage);

        return eventImageMapper.toEventImageDto(savedImage);
    }

    @Override
    @Transactional(readOnly = true)
    public EventDto getHostEventById(UUID eventId, User currentUser) {
        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new ResourceNotFoundException("Event not found with ID: " + eventId));

        if (!event.getHost().getUserId().equals(currentUser.getUserId())) {
            throw new UnauthorizedAccessException("You are not authorized to view this event's details.");
        }

        return eventMapper.toEventDto(event);
    }

    @Override
    @Transactional(readOnly = true)
    public List<EventDto> getEventsByHost(User host) {
        List<Event> events = eventRepository.findByHost(host);
        return eventMapper.toEventDtoList(events);
    }

    @Override
    @Transactional(readOnly = true)
    public List<AttendeeDto> getAttendeesForEvent(UUID eventId, User currentUser) {
        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new ResourceNotFoundException("Event not found with ID: " + eventId));

        if (!event.getHost().getUserId().equals(currentUser.getUserId())) {
            throw new UnauthorizedAccessException("You are not authorized to view attendees for this event.");
        }

        List<Order> completedOrders = orderRepository.findByEventAndStatus(event, OrderStatus.COMPLETED);

        return completedOrders.stream()
                .flatMap(order -> order.getTicketPurchases().stream())
                .map(purchase -> {
                    AttendeeDto dto = new AttendeeDto();
                    dto.setTicketPurchaseId(purchase.getTicketPurchaseId());
                    User customer = purchase.getOrder().getCustomer();
                    dto.setCustomerName(customer.getFirstName() + " " + customer.getLastName());
                    dto.setCustomerEmail(customer.getEmail());
                    dto.setTicketTypeName(purchase.getTicketType().getName());
                    dto.setQuantity(purchase.getQuantity());
                    return dto;
                })
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<EventImageDto> getImagesForEvent(UUID eventId) {
        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new ResourceNotFoundException("Event not found with ID: " + eventId));

        List<EventImage> images = eventImageRepository.findByEvent(event);

        return images.stream()
                .map(eventImageMapper::toEventImageDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public void deleteEventImage(UUID eventId, UUID imageId, User currentUser) {
        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new ResourceNotFoundException("Event not found with ID: " + eventId));

        if (!event.getHost().getUserId().equals(currentUser.getUserId())) {
            throw new UnauthorizedAccessException("You are not authorized to modify this event.");
        }

        EventImage image = eventImageRepository.findById(imageId)
                .orElseThrow(() -> new ResourceNotFoundException("Image not found with ID: " + imageId));

        if (!image.getEvent().getEventId().equals(eventId)) {
            throw new ApiException("Image does not belong to the specified event.");
        }

        fileStorageService.deleteFile(image.getImageUrl());

        eventImageRepository.delete(image);
    }
}