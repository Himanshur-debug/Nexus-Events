package com.nexevent.dao;

import com.nexevent.entities.Event;
import com.nexevent.entities.Review;
import com.nexevent.entities.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface ReviewRepository extends JpaRepository<Review, UUID> {

    @Query("SELECT r FROM Review r JOIN FETCH r.customer WHERE r.event = :event ORDER BY r.reviewDate DESC")
    List<Review> findByEventWithCustomer(@Param("event") Event event);

    boolean existsByEventAndCustomer(Event event, User customer);
}
