package com.example.shop.user;

import com.example.shop.common.DuplicateException;
import com.example.shop.security.JwtService;
import com.example.shop.user.AuthDtos.AuthRequest;
import com.example.shop.user.AuthDtos.AuthResponse;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Bài 3.4 – Đăng ký và đăng nhập.
 *
 * Đăng ký: băm mật khẩu bằng BCrypt rồi lưu. Không bao giờ lưu mật khẩu thô (plain text).
 * Đăng nhập: AuthenticationManager so mật khẩu người dùng gõ với hash trong DB.
 *   - Sai → ném BadCredentialsException → SecurityConfig trả 401.
 *   - Đúng → JwtService ký (sign) một token có hạn dùng.
 */
@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;

    public AuthService(UserRepository userRepository, PasswordEncoder passwordEncoder,
                       AuthenticationManager authenticationManager, JwtService jwtService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
    }

    @Transactional
    public AuthResponse register(AuthRequest req) {
        if (userRepository.existsByUsername(req.username())) {
            throw new DuplicateException("username", req.username());
        }
        User user = userRepository.save(
                new User(req.username(), passwordEncoder.encode(req.password()), Role.USER));
        return new AuthResponse(jwtService.generateToken(user.getUsername(), user.getRole().name()),
                user.getUsername(), user.getRole().name());
    }

    public AuthResponse login(AuthRequest req) {
        // Ném BadCredentialsException nếu sai username/password
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(req.username(), req.password()));
        User user = userRepository.findByUsername(req.username()).orElseThrow();
        return new AuthResponse(jwtService.generateToken(user.getUsername(), user.getRole().name()),
                user.getUsername(), user.getRole().name());
    }
}
