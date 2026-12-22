package com.nexevent.dao;

import com.nexevent.entities.Event;
import com.nexevent.entities.Order;
import com.nexevent.entities.User;
import com.nexevent.enums.OrderStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface OrderRepository extends JpaRepository<Order, UUID> {

    List<Order> findByCustomerOrderByOrderDateDesc(User customer);

    List<Order> findByCustomer(User customer);

    List<Order> findByEventAndStatus(Event event, OrderStatus status);

    boolean existsByCustomerAndEventAndStatus(User customer, Event event, OrderStatus status);

    @Query("SELECT DISTINCT o FROM Order o JOIN FETCH o.customer LEFT JOIN FETCH o.ticketPurchases tp LEFT JOIN FETCH tp.ticketType WHERE o.event = :event AND o.status = :status")
    List<Order> findByEventAndStatusWithDetails(@Param("event") Event event, @Param("status") OrderStatus status);

    @Query("SELECT o FROM Order o JOIN FETCH o.event JOIN FETCH o.customer LEFT JOIN FETCH o.ticketPurchases tp LEFT JOIN FETCH tp.ticketType WHERE o.orderId = :orderId")
    Optional<Order> findByIdWithDetails(@Param("orderId") UUID orderId);

    List<Order> findAllByOrderByOrderDateDesc();
}
