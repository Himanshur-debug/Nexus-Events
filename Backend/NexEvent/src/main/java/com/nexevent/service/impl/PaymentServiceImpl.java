package com.nexevent.service.impl;

import com.nexevent.custom_exception.ApiException;
import com.nexevent.custom_exception.ResourceNotFoundException;
import com.nexevent.custom_exception.UnauthorizedAccessException;
import com.nexevent.dao.OrderRepository;
import com.nexevent.dao.PaymentRepository;
import com.nexevent.dto.PaymentIntentDto;
import com.nexevent.entities.Order;
import com.nexevent.entities.Payment;
import com.nexevent.entities.User;
import com.nexevent.enums.OrderStatus;
import com.nexevent.enums.PaymentMethod;
import com.nexevent.enums.PaymentStatus;
import com.nexevent.service.EmailService;
import com.nexevent.service.PaymentService;
import com.stripe.exception.SignatureVerificationException;
import com.stripe.exception.StripeException;
import com.stripe.model.Event;
import com.stripe.model.PaymentIntent;
import com.stripe.net.Webhook;
import com.stripe.param.PaymentIntentCreateParams;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class PaymentServiceImpl implements PaymentService {

    private final OrderRepository orderRepository;
    private final PaymentRepository paymentRepository;
    private static final Logger logger = LoggerFactory.getLogger(PaymentServiceImpl.class);
    private final EmailService emailService;

    @Value("${stripe.webhook.secret}")
    private String webhookSecret;

    @Override
    @Transactional
    public PaymentIntentDto createPaymentIntent(UUID orderId, User customer) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with ID: " + orderId));

        if (!order.getCustomer().getUserId().equals(customer.getUserId())) {
            throw new UnauthorizedAccessException("You are not authorized to pay for this order.");
        }

        if (order.getStatus() != OrderStatus.PENDING) {
            throw new ApiException("This order is not pending payment. Current status: " + order.getStatus());
        }

        PaymentIntentCreateParams params = PaymentIntentCreateParams.builder()
                .setAmount(order.getTotalAmount().multiply(new java.math.BigDecimal("100")).longValue())
                .setCurrency("usd").putMetadata("orderId", order.getOrderId().toString())
                .putMetadata("customerEmail", customer.getEmail())
                .build();

        try {
            PaymentIntent paymentIntent = PaymentIntent.create(params);

            return new PaymentIntentDto(paymentIntent.getClientSecret());
        } catch (StripeException e) {
            throw new ApiException("Error creating payment intent: " + e.getMessage());
        }
    }

    @Override
    @Transactional
    public void handlePaymentSucceeded(String payload, String sigHeader) throws StripeException {
        Event stripeEvent;

        try {
            stripeEvent = Webhook.constructEvent(payload, sigHeader, webhookSecret);
        } catch (SignatureVerificationException e) {
            throw new ApiException("Invalid Stripe webhook signature.");
        }

        if ("payment_intent.succeeded".equals(stripeEvent.getType())) {
            PaymentIntent paymentIntent = (PaymentIntent) stripeEvent.getDataObjectDeserializer()
                    .getObject()
                    .orElseThrow(() -> new IllegalStateException("Could not deserialize payment intent."));

            String orderIdStr = paymentIntent.getMetadata().get("orderId");
            Order order;
            if (orderIdStr != null && !orderIdStr.isEmpty()) {
                UUID orderId = UUID.fromString(orderIdStr);
                order = orderRepository.findById(orderId)
                        .orElseThrow(() -> new ResourceNotFoundException("Order not found with ID: " + orderId));
            } else {
                logger.warn(
                        "Stripe event is missing 'orderId' metadata. Applying to latest PENDING order as a test fallback.");
                order = orderRepository.findTopByStatusOrderByCreatedAtDesc(OrderStatus.PENDING)
                        .orElseThrow(
                                () -> new ResourceNotFoundException("No pending orders found to apply test payment."));
                logger.info("Applying test payment to orderId: {}", order.getOrderId());
            }

            if (order.getStatus() == OrderStatus.PENDING) {
                Payment payment = new Payment();
                payment.setOrder(order);
                payment.setAmount(order.getTotalAmount());
                payment.setPaymentMethod(PaymentMethod.CREDIT_CARD);
                payment.setPaymentDate(LocalDateTime.now());
                payment.setStatus(PaymentStatus.SUCCESS);
                payment.setTransactionId(paymentIntent.getId());
                paymentRepository.save(payment);

                order.setStatus(OrderStatus.COMPLETED);
                orderRepository.save(order);

                String subject = "Your NexEvent Order Confirmation (ID: " + order.getOrderId().toString() + ")";
                String text = "Hi " + order.getCustomer().getFirstName() + ",\n\n"
                        + "Your payment was successful and your order is confirmed!\n\n"
                        + "Order Details:\n"
                        + "Event: " + order.getEvent().getEventName() + "\n"
                        + "Total Amount: $" + order.getTotalAmount() + "\n\n"
                        + "You can view your tickets in your account dashboard.\n\n"
                        + "Thank you for using NexEvent!";
                emailService.sendSimpleMessage(order.getCustomer().getEmail(), subject, text);
            }
        }
    }
}