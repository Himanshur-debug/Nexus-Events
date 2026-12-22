package com.nexevent.service.impl;

import com.nexevent.custom_exception.ApiException;
import com.nexevent.dao.UserRepository;
import com.nexevent.dto.AuthenticationResponse;
import com.nexevent.dto.LoginRequest;
import com.nexevent.dto.RegisterUserRequest;
import com.nexevent.entities.User;
import com.nexevent.enums.Role;
import com.nexevent.mapper.UserMapper;
import com.nexevent.security.JwtService;
import com.nexevent.service.AuthService;
import com.nexevent.service.EmailService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {

    private final UserRepository userRepository;
    private final UserMapper userMapper;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;
    private final EmailService emailService;

    @Override
    @Transactional
    public AuthenticationResponse register(RegisterUserRequest request) {
        if (request.getRole() == Role.ADMIN) {
            throw new ApiException("Cannot register with ADMIN role.");
        }

        String normalizedEmail = request.getEmail().trim().toLowerCase();
        String normalizedUsername = request.getUsername().trim();

        if (userRepository.findByEmail(normalizedEmail).isPresent()) {
            throw new IllegalStateException("An account with this email already exists.");
        }

        if (userRepository.findByUsername(normalizedUsername).isPresent()) {
            throw new IllegalStateException("This username is already taken.");
        }

        User user = userMapper.toUser(request);
        user.setEmail(normalizedEmail);
        user.setUsername(normalizedUsername);
        user.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        user.setRole(request.getRole());

        User savedUser = userRepository.save(user);

        String welcomeSubject = "Welcome to NexEvent!";
        String welcomeText = "Hi " + savedUser.getFirstName() + ",\n\n"
                + "Thank you for registering with NexEvent! We're excited to have you on board.\n\n"
                + "You can now browse and book tickets for the best events in town.\n\n"
                + "Best regards,\nThe NexEvent Team";
        emailService.sendSimpleMessage(savedUser.getEmail(), welcomeSubject, welcomeText);

        String jwtToken = jwtService.generateToken(savedUser);

        return AuthenticationResponse.builder()
                .token(jwtToken)
                .build();
    }

    @Override
    public AuthenticationResponse login(LoginRequest request) {
        String normalizedEmail = request.getEmail().trim().toLowerCase();

        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(normalizedEmail, request.getPassword()));

        User user = (User) authentication.getPrincipal();
        String jwtToken = jwtService.generateToken(user);

        return AuthenticationResponse.builder()
                .token(jwtToken)
                .build();
    }
}
