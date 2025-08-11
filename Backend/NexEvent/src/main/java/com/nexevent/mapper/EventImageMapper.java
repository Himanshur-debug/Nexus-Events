package com.nexevent.mapper;

import com.nexevent.dto.EventImageDto;
import com.nexevent.entities.EventImage;
import org.mapstruct.Mapper;

@Mapper(componentModel = "spring")
public interface EventImageMapper {

    EventImageDto toEventImageDto(EventImage eventImage);

}