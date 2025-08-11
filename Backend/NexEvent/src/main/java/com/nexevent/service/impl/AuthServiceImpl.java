package com.nexevent.service.impl;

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
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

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
        public AuthenticationResponse register(RegisterUserRequest request) {
                User user = userMapper.toUser(request);

                user.setPasswordHash(passwordEncoder.encode(request.getPassword()));

                if (request.getRole() == Role.ADMIN) {
                        throw new IllegalArgumentException("Cannot register as an ADMIN.");
                }
                user.setRole(request.getRole());

                userRepository.save(user);

                String welcomeSubject = "Welcome to NexEvent!";
                String welcomeText = "Hi " + user.getFirstName() + ",\n\n"
                                + "Thank you for registering with NexEvent! We're excited to have you on board.\n\n"
                                + "You can now browse and book tickets for the best events in town.\n\n"
                                + "Best regards,\nThe NexEvent Team";
                emailService.sendSimpleMessage(user.getEmail(), welcomeSubject, welcomeText);

                String jwtToken = jwtService.generateToken(user);

                return AuthenticationResponse.builder()
                                .token(jwtToken)
                                .build();
        }

        @Override
        public AuthenticationResponse login(LoginRequest request) {
                authenticationManager.authenticate(
                                new UsernamePasswordAuthenticationToken(
                                                request.getEmail(),
                                                request.getPassword()));

                User user = userRepository.findByEmail(request.getEmail())
                                .orElseThrow(() -> new IllegalStateException(
                                                "User not found after successful authentication."));

                String jwtToken = jwtService.generateToken(user);

                return AuthenticationResponse.builder()
                                .token(jwtToken)
                                .build();
        }
}
