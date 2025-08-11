package com.nexevent.controller;

import com.nexevent.dto.*;
import com.nexevent.dto.CreateCategoryRequest;
import com.nexevent.dto.UpdateEventStatusRequest;
import com.nexevent.dto.UpdateUserRoleRequest;
import com.nexevent.service.AdminService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
@RequiredArgsConstructor
public class AdminController {

    private final AdminService adminService;

    @GetMapping("/users")
    public ResponseEntity<List<AdminUserDetailDto>> getAllUsers() {
        List<AdminUserDetailDto> users = adminService.getAllUsers();
        return ResponseEntity.ok(users);
    }

    @GetMapping("/users/{userId}")
    public ResponseEntity<AdminUserDetailDto> getUserById(@PathVariable UUID userId) {
        AdminUserDetailDto user = adminService.getUserById(userId);
        return ResponseEntity.ok(user);
    }

    @PutMapping("/users/{userId}/role")
    public ResponseEntity<AdminUserDetailDto> updateUserRole(
            @PathVariable UUID userId,
            @Valid @RequestBody UpdateUserRoleRequest request) {
        AdminUserDetailDto updatedUser = adminService.updateUserRole(userId, request.getRole());
        return ResponseEntity.ok(updatedUser);
    }

    @GetMapping("/events")
    public ResponseEntity<List<AdminEventDetailDto>> getAllEvents() {
        List<AdminEventDetailDto> events = adminService.getAllEvents();
        return ResponseEntity.ok(events);
    }

    @PutMapping("/events/{eventId}/status")
    public ResponseEntity<AdminEventDetailDto> updateEventStatus(
            @PathVariable UUID eventId,
            @Valid @RequestBody UpdateEventStatusRequest request) {
        AdminEventDetailDto updatedEvent = adminService.updateEventStatus(eventId, request.getStatus());
        return ResponseEntity.ok(updatedEvent);
    }

    @GetMapping("/categories")
    public ResponseEntity<List<CategoryDto>> getAllCategories() {
        List<CategoryDto> categories = adminService.getAllCategories();
        return ResponseEntity.ok(categories);
    }

    @PostMapping("/categories")
    public ResponseEntity<CategoryDto> createCategory(@Valid @RequestBody CreateCategoryRequest request) {
        CategoryDto createdCategory = adminService.createCategory(request);
        return new ResponseEntity<>(createdCategory, HttpStatus.CREATED);
    }

    @DeleteMapping("/categories/{categoryId}")
    public ResponseEntity<Void> deleteCategory(@PathVariable UUID categoryId) {
        adminService.deleteCategory(categoryId);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/orders/{orderId}/mark-as-paid")
    public ResponseEntity<OrderDto> markOrderAsPaid(@PathVariable UUID orderId) {
        OrderDto updatedOrder = adminService.markOrderAsPaid(orderId);
        return ResponseEntity.ok(updatedOrder);
    }
}
