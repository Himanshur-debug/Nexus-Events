package com.nexevent.mapper;

import com.nexevent.dto.OrderDetailDto;
import com.nexevent.dto.OrderDto;
import com.nexevent.entities.Order;

import java.util.List;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface OrderMapper {

    @Mapping(source = "customer.userId", target = "customerId")
    @Mapping(source = "event.eventId", target = "eventId")
    OrderDto toOrderDto(Order order);

    List<OrderDto> toOrderDtoList(List<Order> orders);

    @Mapping(source = "event.eventId", target = "eventId")
    @Mapping(source = "event.eventName", target = "eventName")
    @Mapping(source = "ticketPurchases", target = "ticketPurchases")
    OrderDetailDto toOrderDetailDto(Order order);
}