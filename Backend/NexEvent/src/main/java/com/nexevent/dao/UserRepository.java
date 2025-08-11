package com.nexevent.dao;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import com.nexevent.entities.User;
import java.util.UUID;

public interface UserRepository extends JpaRepository<User, UUID> {

    Optional<User> findByEmail(String email);

    Optional<User> findByUsername(String username);

}
