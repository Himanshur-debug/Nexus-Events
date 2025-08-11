package com.nexevent.dao;

import com.nexevent.entities.*;
import com.nexevent.enums.EventStatus;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface NotificationRepository extends JpaRepository<Notification, UUID> {
	List<Notification> findByUserOrderByCreatedAtDesc(User user);
}
