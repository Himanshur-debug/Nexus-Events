package com.nexevent.dao;

import com.nexevent.entities.Event;
import com.nexevent.entities.User;
import com.nexevent.enums.EventStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.Collection;
import java.util.List;
import java.util.UUID;

@Repository
public interface EventRepository extends JpaRepository<Event, UUID> {

    List<Event> findByHost(User host);

    List<Event> findByStatus(EventStatus status);

    List<Event> findByStatusInOrderByEventDateAsc(Collection<EventStatus> statuses);

    List<Event> findByCityIgnoreCase(String city);

    @Query("SELECT e FROM Event e JOIN FETCH e.host ORDER BY e.eventDate DESC")
    List<Event> findAllWithHost();
}
