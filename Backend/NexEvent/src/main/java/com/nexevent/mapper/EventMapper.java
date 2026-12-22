package com.nexevent.mapper;

import com.nexevent.dto.AdminEventDetailDto;
import com.nexevent.dto.CreateEventRequest;
import com.nexevent.dto.EventDto;
import com.nexevent.entities.Event;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.Mappings;

import java.util.List;

@Mapper(componentModel = "spring")
public interface EventMapper {

    @Mappings({
            @Mapping(target = "eventId", ignore = true),
            @Mapping(target = "status", ignore = true),
            @Mapping(target = "createdAt", ignore = true),
            @Mapping(target = "updatedAt", ignore = true),
            @Mapping(target = "host", ignore = true),
            @Mapping(target = "eventCategories", ignore = true),
            @Mapping(target = "ticketTypes", ignore = true),
            @Mapping(target = "reviews", ignore = true),
            @Mapping(target = "images", ignore = true)
    })
    Event toEvent(CreateEventRequest request);

    EventDto toEventDto(Event event);

    List<EventDto> toEventDtoList(List<Event> events);

    @Mapping(source = "host.userId", target = "hostId")
    @Mapping(source = "host.displayUsername", target = "hostUsername")
    AdminEventDetailDto toAdminEventDetailDto(Event event);

    List<AdminEventDetailDto> toAdminEventDetailDtoList(List<Event> events);
}
