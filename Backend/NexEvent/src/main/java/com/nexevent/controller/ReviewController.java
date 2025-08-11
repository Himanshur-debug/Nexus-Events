package com.nexevent.controller;

import com.nexevent.dto.CreateReviewRequest;
import com.nexevent.dto.ReviewDto;
import com.nexevent.entities.User;
import com.nexevent.service.ReviewService;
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
@RequestMapping("/api/events/{eventId}/reviews")
@RequiredArgsConstructor
public class ReviewController {

    private final ReviewService reviewService;

    @PostMapping
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<ReviewDto> createReview(
            @PathVariable UUID eventId,
            @Valid @RequestBody CreateReviewRequest request,
            Authentication authentication) {
        User customer = (User) authentication.getPrincipal();
        ReviewDto createdReview = reviewService.createReview(eventId, request, customer);
        return new ResponseEntity<>(createdReview, HttpStatus.CREATED);
    }

    @GetMapping
    public ResponseEntity<List<ReviewDto>> getReviewsForEvent(@PathVariable UUID eventId) {
        List<ReviewDto> reviews = reviewService.getReviewsForEvent(eventId);
        return ResponseEntity.ok(reviews);
    }
}