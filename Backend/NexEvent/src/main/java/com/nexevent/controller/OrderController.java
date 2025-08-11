
package com.nexevent.controller;

import com.nexevent.dto.CreateOrderRequest;
import com.nexevent.dto.OrderDetailDto;
import com.nexevent.dto.OrderDto;
import com.nexevent.dto.PaymentIntentDto;
import com.nexevent.entities.User;
import com.nexevent.service.OrderService;
import com.nexevent.service.PaymentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/orders")
@RequiredArgsConstructor
public class OrderController {

    private final OrderService orderService;
    private final PaymentService paymentService;

    @GetMapping
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<List<OrderDto>> getMyOrders(Authentication authentication) {
        User customer = (User) authentication.getPrincipal();
        List<OrderDto> orders = orderService.getOrdersForCustomer(customer);
        return ResponseEntity.ok(orders);
    }

    @GetMapping("/{orderId}")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<OrderDetailDto> getMyOrderDetails(
            @PathVariable UUID orderId,
            Authentication authentication) {
        User customer = (User) authentication.getPrincipal();
        OrderDetailDto orderDetails = orderService.getOrderDetails(orderId, customer);
        return ResponseEntity.ok(orderDetails);
    }

    @PostMapping
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<OrderDto> createOrder(
            @Valid @RequestBody CreateOrderRequest request,
            Authentication authentication) {
        User customer = (User) authentication.getPrincipal();
        OrderDto createdOrder = orderService.createOrder(request, customer);
        return ResponseEntity.status(HttpStatus.CREATED).body(createdOrder);
    }

    @PostMapping("/{orderId}/create-payment-intent")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<PaymentIntentDto> createPaymentIntentForOrder(
            @PathVariable UUID orderId,
            Authentication authentication) {
        User customer = (User) authentication.getPrincipal();
        PaymentIntentDto paymentIntentDto = paymentService.createPaymentIntent(orderId, customer);
        return ResponseEntity.ok(paymentIntentDto);
    }
}
