package com.nexevent.service.impl;

import com.nexevent.custom_exception.ApiException;
import com.nexevent.custom_exception.ResourceNotFoundException;
import com.nexevent.dao.CategoryRepository;
import com.nexevent.dao.EventRepository;
import com.nexevent.dao.OrderRepository;
import com.nexevent.dao.PaymentRepository;
import com.nexevent.dao.TicketTypeRepository;
import com.nexevent.dao.UserRepository;
import com.nexevent.dto.AdminEventDetailDto;
import com.nexevent.dto.AdminUserDetailDto;
import com.nexevent.dto.CategoryDto;
import com.nexevent.dto.CreateCategoryRequest;
import com.nexevent.dto.OrderDto;
import com.nexevent.entities.Category;
import com.nexevent.entities.Event;
import com.nexevent.entities.Order;
import com.nexevent.entities.Payment;
import com.nexevent.entities.TicketPurchase;
import com.nexevent.entities.User;
import com.nexevent.enums.EventStatus;
import com.nexevent.enums.OrderStatus;
import com.nexevent.enums.PaymentMethod;
import com.nexevent.enums.PaymentStatus;
import com.nexevent.enums.Role;
import com.nexevent.mapper.CategoryMapper;
import com.nexevent.mapper.EventMapper;
import com.nexevent.mapper.OrderMapper;
import com.nexevent.mapper.UserMapper;
import com.nexevent.service.AdminService;
import com.nexevent.service.EmailService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AdminServiceImpl implements AdminService {

    private final UserRepository userRepository;
    private final EventRepository eventRepository;
    private final CategoryRepository categoryRepository;
    private final UserMapper userMapper;
    private final EventMapper eventMapper;
    private final CategoryMapper categoryMapper;
    private final OrderRepository orderRepository;
    private final PaymentRepository paymentRepository;
    private final TicketTypeRepository ticketTypeRepository;
    private final OrderMapper orderMapper;
    private final EmailService emailService;

    @Override
    @Transactional(readOnly = true)
    public List<AdminUserDetailDto> getAllUsers() {
        List<User> users = userRepository.findAll();
        return users.stream()
                .map(userMapper::toAdminUserDetailDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public AdminUserDetailDto getUserById(UUID userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with ID: " + userId));
        return userMapper.toAdminUserDetailDto(user);
    }

    @Override
    @Transactional
    public AdminUserDetailDto updateUserRole(UUID userId, Role newRole, User currentAdmin) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with ID: " + userId));

        if (currentAdmin != null && user.getUserId().equals(currentAdmin.getUserId()) && newRole != Role.ADMIN) {
            throw new ApiException("Administrators cannot demote their own account.");
        }

        user.setRole(newRole);
        User updatedUser = userRepository.save(user);
        return userMapper.toAdminUserDetailDto(updatedUser);
    }

    @Override
    @Transactional(readOnly = true)
    public List<AdminEventDetailDto> getAllEvents() {
        List<Event> events = eventRepository.findAllWithHost();
        return eventMapper.toAdminEventDetailDtoList(events);
    }

    @Override
    @Transactional
    public AdminEventDetailDto updateEventStatus(UUID eventId, EventStatus newStatus) {
        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new ResourceNotFoundException("Event not found with ID: " + eventId));

        EventStatus previousStatus = event.getStatus();
        event.setStatus(newStatus);
        Event updatedEvent = eventRepository.save(event);

        if (newStatus == EventStatus.CANCELLED && previousStatus != EventStatus.CANCELLED) {
            List<Order> pendingOrders = orderRepository.findByEventAndStatusWithDetails(event, OrderStatus.PENDING);
            Map<UUID, Integer> quantitiesToRelease = new TreeMap<>();
            for (Order pendingOrder : pendingOrders) {
                pendingOrder.setStatus(OrderStatus.CANCELLED);
                for (TicketPurchase purchase : pendingOrder.getTicketPurchases()) {
                    quantitiesToRelease.merge(
                            purchase.getTicketType().getTicketTypeId(),
                            purchase.getQuantity(),
                            Integer::sum);
                }
                orderRepository.save(pendingOrder);
            }
            for (Map.Entry<UUID, Integer> entry : quantitiesToRelease.entrySet()) {
                ticketTypeRepository.findByIdForUpdate(entry.getKey()).ifPresent(ticketType -> {
                    int updatedSold = Math.max(0, ticketType.getSoldQuantity() - entry.getValue());
                    ticketType.setSoldQuantity(updatedSold);
                    ticketTypeRepository.save(ticketType);
                });
            }
        }

        return eventMapper.toAdminEventDetailDto(updatedEvent);
    }

    @Override
    @Transactional(readOnly = true)
    public List<CategoryDto> getAllCategories() {
        List<Category> categories = categoryRepository.findAll();
        return categoryMapper.toCategoryDtoList(categories);
    }

    @Override
    @Transactional
    public CategoryDto createCategory(CreateCategoryRequest request) {
        String normalizedName = request.getCategoryName().trim();
        if (categoryRepository.findByCategoryName(normalizedName).isPresent()) {
            throw new IllegalStateException("Category '" + normalizedName + "' already exists.");
        }

        Category newCategory = categoryMapper.toCategory(request);
        newCategory.setCategoryName(normalizedName);
        Category savedCategory = categoryRepository.save(newCategory);
        return categoryMapper.toCategoryDto(savedCategory);
    }

    @Override
    @Transactional
    public void deleteCategory(UUID categoryId) {
        Category category = categoryRepository.findById(categoryId)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with ID: " + categoryId));

        if (category.getEventCategories() != null && !category.getEventCategories().isEmpty()) {
            throw new IllegalStateException("Cannot delete category. It is currently in use by "
                    + category.getEventCategories().size() + " event(s).");
        }

        categoryRepository.delete(category);
    }

    @Override
    @Transactional(readOnly = true)
    public List<OrderDto> getAllOrders() {
        List<Order> orders = orderRepository.findAllByOrderByOrderDateDesc();
        return orderMapper.toOrderDtoList(orders);
    }

    @Override
    @Transactional
    public OrderDto markOrderAsPaid(UUID orderId) {
        Order order = orderRepository.findByIdWithDetails(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with ID: " + orderId));

        if (order.getStatus() != OrderStatus.PENDING) {
            throw new IllegalStateException("Order is not in PENDING status.");
        }

        if (!paymentRepository.existsByOrder(order)) {
            Payment payment = new Payment();
            payment.setOrder(order);
            payment.setAmount(order.getTotalAmount());
            payment.setPaymentMethod(PaymentMethod.BANK_TRANSFER);
            payment.setPaymentDate(LocalDateTime.now());
            payment.setStatus(PaymentStatus.SUCCESS);
            payment.setTransactionId("MANUAL_ADMIN_APPROVAL_" + UUID.randomUUID());
            paymentRepository.save(payment);
            order.setPayment(payment);
        }

        order.setStatus(OrderStatus.COMPLETED);
        Order updatedOrder = orderRepository.save(order);

        String subject = "Your NexEvent Order Confirmation (ID: " + order.getOrderId() + ")";
        String text = "Hi " + order.getCustomer().getFirstName() + ",\n\n"
                + "Your order has been confirmed by an administrator!\n\n"
                + "Order Details:\n"
                + "Event: " + order.getEvent().getEventName() + "\n"
                + "Total Amount: $" + order.getTotalAmount() + "\n\n"
                + "You can view your tickets in your account dashboard.\n\n"
                + "Thank you for using NexEvent!";
        emailService.sendSimpleMessage(order.getCustomer().getEmail(), subject, text);

        return orderMapper.toOrderDto(updatedOrder);
    }
}