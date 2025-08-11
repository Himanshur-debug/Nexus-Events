package com.nexevent.service;

import com.nexevent.dto.AdminEventDetailDto;
import com.nexevent.dto.AdminUserDetailDto;
import com.nexevent.dto.CategoryDto;
import com.nexevent.dto.CreateCategoryRequest;
import com.nexevent.enums.EventStatus;
import com.nexevent.enums.Role;
import com.nexevent.dto.OrderDto;

import java.util.List;
import java.util.UUID;

public interface AdminService {

    List<AdminUserDetailDto> getAllUsers();

    AdminUserDetailDto getUserById(UUID userId);

    AdminUserDetailDto updateUserRole(UUID userId, Role newRole);

    List<AdminEventDetailDto> getAllEvents();

    AdminEventDetailDto updateEventStatus(UUID eventId, EventStatus newStatus);

    List<CategoryDto> getAllCategories();

    CategoryDto createCategory(CreateCategoryRequest request);

    void deleteCategory(UUID categoryId);

    OrderDto markOrderAsPaid(UUID orderId);

}