package com.nexevent.dao;

import com.nexevent.entities.*;
import com.nexevent.enums.EventStatus;
import com.nexevent.enums.OrderStatus;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface OrderRepository extends JpaRepository<Order, UUID> {

    List<Order> findByCustomer(User customer);

    Optional<Order> findTopByStatusOrderByCreatedAtDesc(OrderStatus status);

    List<Order> findByEventAndStatus(Event event, OrderStatus status);
}
