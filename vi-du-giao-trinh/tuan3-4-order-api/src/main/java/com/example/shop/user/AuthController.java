package com.example.shop.user;

import com.example.shop.user.AuthDtos.AuthRequest;
import com.example.shop.user.AuthDtos.AuthResponse;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/**
 * Bài 3.4 – Endpoint công khai (permitAll trong SecurityConfig): đăng ký và đăng nhập.
 *
 *   POST /api/auth/register  { "username": "minh", "password": "minh123" }  → 201 + token
 *   POST /api/auth/login     { "username": "user", "password": "user123" }  → 200 + token
 */
@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public AuthResponse register(@Valid @RequestBody AuthRequest req) {
        return authService.register(req);
    }

    @PostMapping("/login")
    public AuthResponse login(@Valid @RequestBody AuthRequest req) {
        return authService.login(req);
    }
}
