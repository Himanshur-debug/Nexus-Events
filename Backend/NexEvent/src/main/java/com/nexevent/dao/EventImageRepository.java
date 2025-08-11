package com.nexevent.dao;

import com.nexevent.entities.Event;
import com.nexevent.entities.EventImage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface EventImageRepository extends JpaRepository<EventImage, UUID> {

    List<EventImage> findByEvent(Event event);
}