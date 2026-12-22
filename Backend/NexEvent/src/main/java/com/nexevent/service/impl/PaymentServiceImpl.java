package com.nexevent.service.impl;

import com.nexevent.custom_exception.ApiException;
import com.nexevent.custom_exception.ResourceNotFoundException;
import com.nexevent.custom_exception.UnauthorizedAccessException;
import com.nexevent.dao.OrderRepository;
import com.nexevent.dao.PaymentRepository;
import com.nexevent.dao.TicketTypeRepository;
import com.nexevent.dto.PaymentIntentDto;
import com.nexevent.entities.Order;
import com.nexevent.entities.Payment;
import com.nexevent.entities.TicketPurchase;
import com.nexevent.entities.TicketType;
import com.nexevent.entities.User;
import com.nexevent.enums.OrderStatus;
import com.nexevent.enums.PaymentMethod;
import com.nexevent.enums.PaymentStatus;
import com.nexevent.service.EmailService;
import com.nexevent.service.PaymentService;
import com.stripe.exception.StripeException;
import com.stripe.model.Event;
import com.stripe.model.EventDataObjectDeserializer;
import com.stripe.model.PaymentIntent;
import com.stripe.model.StripeObject;
import com.stripe.net.RequestOptions;
import com.stripe.net.Webhook;
import com.stripe.param.PaymentIntentCreateParams;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class PaymentServiceImpl implements PaymentService {

    private static final Logger logger = LoggerFactory.getLogger(PaymentServiceImpl.class);
    private static final BigDecimal CENTS_MULTIPLIER = new BigDecimal("100");

    private final OrderRepository orderRepository;
    private final PaymentRepository paymentRepository;
    private final TicketTypeRepository ticketTypeRepository;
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

        long amountInCents = toCents(order.getTotalAmount());
        if (amountInCents <= 0) {
            throw new ApiException("Free orders do not require Stripe payment.");
        }

        PaymentIntentCreateParams params = PaymentIntentCreateParams.builder()
                .setAmount(amountInCents)
                .setCurrency("usd")
                .putMetadata("orderId", order.getOrderId().toString())
                .putMetadata("customerEmail", customer.getEmail())
                .build();

        RequestOptions requestOptions = RequestOptions.builder()
                .setIdempotencyKey("payment-intent-order-" + order.getOrderId())
                .build();

        try {
            PaymentIntent paymentIntent = PaymentIntent.create(params, requestOptions);
            return new PaymentIntentDto(paymentIntent.getClientSecret());
        } catch (StripeException e) {
            logger.error("Stripe error creating payment intent for order {}: {}", orderId, e.getMessage());
            throw new ApiException("Unable to initialize payment at this time. Please try again.");
        }
    }

    @Override
    @Transactional
    public void handlePaymentSucceeded(String payload, String sigHeader) throws StripeException {
        Event stripeEvent = Webhook.constructEvent(payload, sigHeader, webhookSecret);

        String eventType = stripeEvent.getType();
        if (!"payment_intent.succeeded".equals(eventType)
                && !"payment_intent.payment_failed".equals(eventType)
                && !"payment_intent.canceled".equals(eventType)) {
            return;
        }

        PaymentIntent paymentIntent = extractPaymentIntent(stripeEvent);
        if (paymentIntent == null) {
            logger.warn("Could not deserialize PaymentIntent for Stripe event {}", stripeEvent.getId());
            return;
        }

        Map<String, String> metadata = paymentIntent.getMetadata();
        String orderIdStr = metadata != null ? metadata.get("orderId") : null;
        if (orderIdStr == null || orderIdStr.isBlank()) {
            logger.warn("Ignoring Stripe event {} ({}) because 'orderId' metadata is missing.",
                    stripeEvent.getId(), eventType);
            return;
        }

        UUID orderId;
        try {
            orderId = UUID.fromString(orderIdStr);
        } catch (IllegalArgumentException ex) {
            logger.warn("Ignoring Stripe event {} because 'orderId' metadata '{}' is not a valid UUID.",
                    stripeEvent.getId(), orderIdStr);
            return;
        }

        Optional<Order> orderOpt = orderRepository.findByIdWithDetails(orderId);
        if (orderOpt.isEmpty()) {
            logger.warn("Stripe event {} referenced unknown orderId {}", stripeEvent.getId(), orderId);
            return;
        }

        Order order = orderOpt.get();
        if (order.getStatus() != OrderStatus.PENDING) {
            return;
        }

        if ("payment_intent.succeeded".equals(eventType)) {
            long expectedCents = toCents(order.getTotalAmount());
            Long receivedCents = paymentIntent.getAmountReceived() != null && paymentIntent.getAmountReceived() > 0
                    ? paymentIntent.getAmountReceived()
                    : paymentIntent.getAmount();

            if (receivedCents == null || receivedCents != expectedCents) {
                logger.error("Payment amount mismatch for order {}: expected {} cents, received {} cents.",
                        orderId, expectedCents, receivedCents);
                throw new ApiException("Payment amount does not match order total.");
            }
            if (paymentIntent.getCurrency() != null && !"usd".equalsIgnoreCase(paymentIntent.getCurrency())) {
                logger.error("Payment currency mismatch for order {}: expected usd, received {}",
                        orderId, paymentIntent.getCurrency());
                throw new ApiException("Payment currency mismatch.");
            }

            if (!paymentRepository.existsByOrder(order)) {
                Payment payment = new Payment();
                payment.setOrder(order);
                payment.setAmount(order.getTotalAmount());
                payment.setPaymentMethod(PaymentMethod.CREDIT_CARD);
                payment.setPaymentDate(LocalDateTime.now());
                payment.setStatus(PaymentStatus.SUCCESS);
                payment.setTransactionId(paymentIntent.getId());
                paymentRepository.save(payment);
                order.setPayment(payment);
            }

            order.setStatus(OrderStatus.COMPLETED);
            orderRepository.save(order);

            String subject = "Your NexEvent Order Confirmation (ID: " + order.getOrderId() + ")";
            String text = "Hi " + order.getCustomer().getFirstName() + ",\n\n"
                    + "Your payment was successful and your order is confirmed!\n\n"
                    + "Order Details:\n"
                    + "Event: " + order.getEvent().getEventName() + "\n"
                    + "Total Amount: $" + order.getTotalAmount() + "\n\n"
                    + "You can view your tickets in your account dashboard.\n\n"
                    + "Thank you for using NexEvent!";
            emailService.sendSimpleMessage(order.getCustomer().getEmail(), subject, text);
        } else {
            OrderStatus failureStatus = "payment_intent.canceled".equals(eventType)
                    ? OrderStatus.CANCELLED
                    : OrderStatus.FAILED;
            order.setStatus(failureStatus);
            java.util.Map<UUID, Integer> quantitiesToRelease = new java.util.TreeMap<>();
            for (TicketPurchase purchase : order.getTicketPurchases()) {
                quantitiesToRelease.merge(
                        purchase.getTicketType().getTicketTypeId(),
                        purchase.getQuantity(),
                        Integer::sum);
            }
            for (java.util.Map.Entry<UUID, Integer> entry : quantitiesToRelease.entrySet()) {
                ticketTypeRepository.findByIdForUpdate(entry.getKey()).ifPresent(ticketType -> {
                    int updatedSold = Math.max(0, ticketType.getSoldQuantity() - entry.getValue());
                    ticketType.setSoldQuantity(updatedSold);
                    ticketTypeRepository.save(ticketType);
                });
            }
            orderRepository.save(order);
            logger.info("Order {} marked {} due to Stripe event {} and ticket inventory released.",
                    orderId, failureStatus, eventType);
        }
    }

    private PaymentIntent extractPaymentIntent(Event stripeEvent) {
        EventDataObjectDeserializer deserializer = stripeEvent.getDataObjectDeserializer();
        Optional<StripeObject> objOpt = deserializer.getObject();
        if (objOpt.isPresent() && objOpt.get() instanceof PaymentIntent pi) {
            return pi;
        }
        return null;
    }

    private long toCents(BigDecimal amount) {
        return amount.multiply(CENTS_MULTIPLIER)
                .setScale(0, RoundingMode.HALF_UP)
                .longValueExact();
    }
}