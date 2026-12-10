package com.example.shop.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

/**
 * Bài 3.4 – Bộ lọc đọc JWT ở MỖI request (chạy trước controller).
 *
 * Luồng:
 *   1. Lấy header "Authorization: Bearer <token>". Không có → cho đi tiếp, chưa đăng nhập.
 *   2. Token hợp lệ → nạp user từ DB, tạo Authentication, đặt vào SecurityContextHolder.
 *   3. Các bước sau (authorizeHttpRequests, @PreAuthorize, controller) đọc SecurityContext
 *      để biết "ai đang gọi" và "có quyền gì".
 *
 * Filter KHÔNG tự trả 401. Token sai chỉ có nghĩa là "chưa đăng nhập"; nếu endpoint cần đăng nhập,
 * Spring Security sẽ gọi RestAuthenticationEntryPoint để trả 401.
 *
 * OncePerRequestFilter: đảm bảo chạy đúng 1 lần mỗi request, kể cả khi filter được đăng ký 2 nơi.
 */
@Component
public class JwtAuthFilter extends OncePerRequestFilter {

    private static final String PREFIX = "Bearer ";

    private final JwtService jwtService;
    private final UserDetailsService userDetailsService;

    public JwtAuthFilter(JwtService jwtService, UserDetailsService userDetailsService) {
        this.jwtService = jwtService;
        this.userDetailsService = userDetailsService;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response,
                                    FilterChain chain) throws ServletException, IOException {
        String header = request.getHeader("Authorization");
        if (header != null && header.startsWith(PREFIX)) {
            String token = header.substring(PREFIX.length());
            if (jwtService.isValid(token)) {
                try {
                    UserDetails user = userDetailsService.loadUserByUsername(jwtService.extractUsername(token));
                    var auth = new UsernamePasswordAuthenticationToken(user, null, user.getAuthorities());
                    auth.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
                    SecurityContextHolder.getContext().setAuthentication(auth);
                } catch (UsernameNotFoundException ignored) {
                    // token đúng chữ ký nhưng user đã bị xóa → coi như chưa đăng nhập
                }
            }
        }
        chain.doFilter(request, response);
    }
}
