package com.nexevent.controller;

import com.nexevent.dto.*;
import com.nexevent.entities.User;
import com.nexevent.service.AdminService;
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
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
@RequiredArgsConstructor
public class AdminController {

    private final AdminService adminService;

    @GetMapping("/users")
    public ResponseEntity<List<AdminUserDetailDto>> getAllUsers() {
        return ResponseEntity.ok(adminService.getAllUsers());
    }

    @GetMapping("/users/{userId}")
    public ResponseEntity<AdminUserDetailDto> getUserById(@PathVariable UUID userId) {
        return ResponseEntity.ok(adminService.getUserById(userId));
    }

    @PutMapping("/users/{userId}/role")
    public ResponseEntity<AdminUserDetailDto> updateUserRole(
            @PathVariable UUID userId,
            @Valid @RequestBody UpdateUserRoleRequest request,
            Authentication authentication) {
        User currentAdmin = (User) authentication.getPrincipal();
        return ResponseEntity.ok(adminService.updateUserRole(userId, request.getRole(), currentAdmin));
    }

    @GetMapping("/events")
    public ResponseEntity<List<AdminEventDetailDto>> getAllEvents() {
        return ResponseEntity.ok(adminService.getAllEvents());
    }

    @PutMapping("/events/{eventId}/status")
    public ResponseEntity<AdminEventDetailDto> updateEventStatus(
            @PathVariable UUID eventId,
            @Valid @RequestBody UpdateEventStatusRequest request) {
        return ResponseEntity.ok(adminService.updateEventStatus(eventId, request.getStatus()));
    }

    @GetMapping("/categories")
    public ResponseEntity<List<CategoryDto>> getAllCategories() {
        return ResponseEntity.ok(adminService.getAllCategories());
    }

    @PostMapping("/categories")
    public ResponseEntity<CategoryDto> createCategory(@Valid @RequestBody CreateCategoryRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(adminService.createCategory(request));
    }

    @DeleteMapping("/categories/{categoryId}")
    public ResponseEntity<Void> deleteCategory(@PathVariable UUID categoryId) {
        adminService.deleteCategory(categoryId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/orders")
    public ResponseEntity<List<OrderDto>> getAllOrders() {
        return ResponseEntity.ok(adminService.getAllOrders());
    }

    @PostMapping("/orders/{orderId}/mark-as-paid")
    public ResponseEntity<OrderDto> markOrderAsPaid(@PathVariable UUID orderId) {
        return ResponseEntity.ok(adminService.markOrderAsPaid(orderId));
    }
}
