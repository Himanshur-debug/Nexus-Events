package com.nexevent.service;

import com.nexevent.dto.AuthenticationResponse;
import com.nexevent.dto.LoginRequest;
import com.nexevent.dto.RegisterUserRequest;

public interface AuthService {

    AuthenticationResponse register(RegisterUserRequest request);

    AuthenticationResponse login(LoginRequest request);
}
