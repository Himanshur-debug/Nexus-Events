package com.nexevent.mapper;

import com.nexevent.dto.CreateTicketTypeRequest;
import com.nexevent.dto.TicketTypeDto;
import com.nexevent.entities.TicketType;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import java.util.List;

@Mapper(componentModel = "spring")
public interface TicketTypeMapper {

    @Mapping(target = "ticketTypeId", ignore = true)
    @Mapping(target = "soldQuantity", ignore = true)
    @Mapping(target = "event", ignore = true)
    TicketType toTicketType(CreateTicketTypeRequest request);

    @Mapping(source = "event.eventId", target = "eventId")
    TicketTypeDto toTicketTypeDto(TicketType ticketType);

    List<TicketTypeDto> toTicketTypeDtoList(List<TicketType> ticketTypes);
}