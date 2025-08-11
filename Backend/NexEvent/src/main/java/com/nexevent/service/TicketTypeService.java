package com.nexevent.service;

import com.nexevent.dto.CreateTicketTypeRequest;
import com.nexevent.dto.TicketTypeDto;
import com.nexevent.dto.UpdateTicketTypeRequest;
import com.nexevent.entities.User;

import java.util.List;
import java.util.UUID;

public interface TicketTypeService {

    TicketTypeDto createTicketType(UUID eventId, CreateTicketTypeRequest request, User currentUser);

    List<TicketTypeDto> getTicketTypesForEvent(UUID eventId, User currentUser);

    TicketTypeDto updateTicketType(UUID eventId, UUID ticketTypeId, UpdateTicketTypeRequest request, User currentUser);

    void deleteTicketType(UUID eventId, UUID ticketTypeId, User currentUser);

    List<TicketTypeDto> getPublicTicketTypesForEvent(UUID eventId);

}