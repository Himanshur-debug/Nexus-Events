package com.nexevent.service.impl;

import com.nexevent.custom_exception.ApiException;
import com.nexevent.custom_exception.ResourceNotFoundException;
import com.nexevent.custom_exception.UnauthorizedAccessException;
import com.nexevent.dao.EventRepository;
import com.nexevent.dao.TicketTypeRepository;
import com.nexevent.dto.CreateTicketTypeRequest;
import com.nexevent.dto.TicketTypeDto;
import com.nexevent.dto.UpdateTicketTypeRequest;
import com.nexevent.entities.Event;
import com.nexevent.entities.TicketType;
import com.nexevent.entities.User;
import com.nexevent.mapper.TicketTypeMapper;
import com.nexevent.service.TicketTypeService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class TicketTypeServiceImpl implements TicketTypeService {

    private final TicketTypeRepository ticketTypeRepository;
    private final EventRepository eventRepository;
    private final TicketTypeMapper ticketTypeMapper;

    @Override
    @Transactional
    public TicketTypeDto createTicketType(UUID eventId, CreateTicketTypeRequest request, User currentUser) {
        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new ResourceNotFoundException("Event not found with ID: " + eventId));

        if (!event.getHost().getUserId().equals(currentUser.getUserId())) {
            throw new UnauthorizedAccessException("You are not authorized to add tickets to this event.");
        }

        TicketType newTicketType = ticketTypeMapper.toTicketType(request);

        newTicketType.setEvent(event);
        newTicketType.setSoldQuantity(0);
        TicketType savedTicketType = ticketTypeRepository.save(newTicketType);

        return ticketTypeMapper.toTicketTypeDto(savedTicketType);
    }

    @Override
    @Transactional(readOnly = true)
    public List<TicketTypeDto> getTicketTypesForEvent(UUID eventId, User currentUser) {
        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new ResourceNotFoundException("Event not found with ID: " + eventId));

        if (!event.getHost().getUserId().equals(currentUser.getUserId())) {
            throw new UnauthorizedAccessException("You are not authorized to view tickets for this event.");
        }

        List<TicketType> ticketTypes = ticketTypeRepository.findByEvent(event);

        return ticketTypeMapper.toTicketTypeDtoList(ticketTypes);
    }

    @Override
    @Transactional
    public TicketTypeDto updateTicketType(UUID eventId, UUID ticketTypeId, UpdateTicketTypeRequest request,
            User currentUser) {
        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new ResourceNotFoundException("Event not found with ID: " + eventId));
        if (!event.getHost().getUserId().equals(currentUser.getUserId())) {
            throw new UnauthorizedAccessException("You are not authorized to modify this event.");
        }

        TicketType ticketType = ticketTypeRepository.findById(ticketTypeId)
                .orElseThrow(() -> new ResourceNotFoundException("Ticket Type not found with ID: " + ticketTypeId));

        if (!ticketType.getEvent().getEventId().equals(eventId)) {
            throw new ApiException("Ticket type does not belong to the specified event.");
        }

        if (request.getName() != null)
            ticketType.setName(request.getName());
        if (request.getPrice() != null)
            ticketType.setPrice(request.getPrice());
        if (request.getTotalQuantity() != null)
            ticketType.setTotalQuantity(request.getTotalQuantity());
        if (request.getDescription() != null)
            ticketType.setDescription(request.getDescription());

        TicketType updatedTicketType = ticketTypeRepository.save(ticketType);
        return ticketTypeMapper.toTicketTypeDto(updatedTicketType);
    }

    @Override
    @Transactional
    public void deleteTicketType(UUID eventId, UUID ticketTypeId, User currentUser) {
        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new ResourceNotFoundException("Event not found with ID: " + eventId));
        if (!event.getHost().getUserId().equals(currentUser.getUserId())) {
            throw new UnauthorizedAccessException("You are not authorized to modify this event.");
        }

        TicketType ticketType = ticketTypeRepository.findById(ticketTypeId)
                .orElseThrow(() -> new ResourceNotFoundException("Ticket Type not found with ID: " + ticketTypeId));

        if (!ticketType.getEvent().getEventId().equals(eventId)) {
            throw new ApiException("Ticket type does not belong to the specified event.");
        }

        if (ticketType.getSoldQuantity() > 0) {
            throw new ApiException("Cannot delete ticket type because tickets have already been sold.");
        }

        ticketTypeRepository.delete(ticketType);
    }

    @Override
    @Transactional(readOnly = true)
    public List<TicketTypeDto> getPublicTicketTypesForEvent(UUID eventId) {
        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new ResourceNotFoundException("Event not found with ID: " + eventId));

        List<TicketType> ticketTypes = ticketTypeRepository.findByEvent(event);

        return ticketTypeMapper.toTicketTypeDtoList(ticketTypes);
    }
}