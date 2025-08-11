package com.nexevent.service;

import com.nexevent.dto.CreateOrderRequest;
import com.nexevent.dto.OrderDetailDto;
import com.nexevent.dto.OrderDto;
import com.nexevent.entities.User;

import java.util.List;
import java.util.UUID;

public interface OrderService {

    OrderDto createOrder(CreateOrderRequest request, User customer);

    List<OrderDto> getOrdersForCustomer(User customer);

    OrderDetailDto getOrderDetails(UUID orderId, User customer);
}