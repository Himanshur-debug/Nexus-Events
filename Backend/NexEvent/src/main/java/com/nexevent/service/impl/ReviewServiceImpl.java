package com.nexevent.service.impl;

import com.nexevent.custom_exception.ApiException;
import com.nexevent.custom_exception.ResourceNotFoundException;
import com.nexevent.dao.EventRepository;
import com.nexevent.dao.OrderRepository;
import com.nexevent.dao.ReviewRepository;
import com.nexevent.dto.CreateReviewRequest;
import com.nexevent.dto.ReviewDto;
import com.nexevent.entities.Event;
import com.nexevent.entities.Review;
import com.nexevent.entities.User;
import com.nexevent.enums.OrderStatus;
import com.nexevent.mapper.ReviewMapper;
import com.nexevent.service.ReviewService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ReviewServiceImpl implements ReviewService {

    private final ReviewRepository reviewRepository;
    private final EventRepository eventRepository;
    private final OrderRepository orderRepository;
    private final ReviewMapper reviewMapper;

    @Override
    @Transactional
    public ReviewDto createReview(UUID eventId, CreateReviewRequest request, User customer) {
        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new ResourceNotFoundException("Event not found with ID: " + eventId));

        boolean hasCompletedOrder = orderRepository.findByCustomer(customer)
                .stream()
                .anyMatch(order -> order.getEvent().getEventId().equals(eventId)
                        && order.getStatus() == OrderStatus.COMPLETED);

        if (!hasCompletedOrder) {
            throw new ApiException("You can only review events for which you have a completed order.");
        }

        Review newReview = new Review();
        newReview.setEvent(event);
        newReview.setCustomer(customer);
        newReview.setRating(request.getRating());
        newReview.setComment(request.getComment());
        newReview.setReviewDate(LocalDateTime.now());

        Review savedReview = reviewRepository.save(newReview);

        return reviewMapper.toReviewDto(savedReview);
    }

    @Override
    @Transactional(readOnly = true)
    public List<ReviewDto> getReviewsForEvent(UUID eventId) {
        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new ResourceNotFoundException("Event not found with ID: " + eventId));

        List<Review> reviews = reviewRepository.findByEvent(event);

        return reviews.stream()
                .map(reviewMapper::toReviewDto)
                .collect(Collectors.toList());
    }
}