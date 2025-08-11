package com.nexevent.service;

import com.nexevent.dto.CreateReviewRequest;
import com.nexevent.dto.ReviewDto;
import com.nexevent.entities.User;

import java.util.List;
import java.util.UUID;

public interface ReviewService {

    ReviewDto createReview(UUID eventId, CreateReviewRequest request, User customer);

    List<ReviewDto> getReviewsForEvent(UUID eventId);
}