package com.example.shop.user;

import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

/**
 * Bài 3.4 – Cầu nối giữa bảng users của ta và Spring Security.
 *
 * Spring Security không biết entity User của ta; nó chỉ hiểu interface UserDetails.
 * Class này đọc User từ DB rồi chuyển thành UserDetails (username, password hash, quyền).
 * roles("ADMIN") sẽ thành quyền "ROLE_ADMIN" – khớp với hasRole("ADMIN") trong SecurityConfig.
 */
@Service
public class AppUserDetailsService implements UserDetailsService {

    private final UserRepository userRepository;

    public AppUserDetailsService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @Override
    public UserDetails loadUserByUsername(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new UsernameNotFoundException("Không có user " + username));
        return org.springframework.security.core.userdetails.User
                .withUsername(user.getUsername())
                .password(user.getPasswordHash())
                .roles(user.getRole().name())
                .build();
    }
}
