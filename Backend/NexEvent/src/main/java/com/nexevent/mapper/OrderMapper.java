package com.nexevent.mapper;

import com.nexevent.dto.OrderDetailDto;
import com.nexevent.dto.OrderDto;
import com.nexevent.dto.TicketPurchaseDto;
import com.nexevent.entities.Order;
import com.nexevent.entities.TicketPurchase;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import java.util.List;

@Mapper(componentModel = "spring")
public interface OrderMapper {

    @Mapping(source = "customer.userId", target = "customerId")
    @Mapping(source = "event.eventId", target = "eventId")
    OrderDto toOrderDto(Order order);

    List<OrderDto> toOrderDtoList(List<Order> orders);

    @Mapping(source = "ticketType.name", target = "ticketTypeName")
    TicketPurchaseDto toTicketPurchaseDto(TicketPurchase purchase);

    @Mapping(source = "event.eventId", target = "eventId")
    @Mapping(source = "event.eventName", target = "eventName")
    @Mapping(source = "ticketPurchases", target = "ticketPurchases")
    OrderDetailDto toOrderDetailDto(Order order);
}