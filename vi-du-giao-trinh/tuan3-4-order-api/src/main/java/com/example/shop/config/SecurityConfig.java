package com.example.shop.config;

import com.example.shop.security.JwtAuthFilter;
import com.example.shop.security.ProblemResponses.RestAccessDeniedHandler;
import com.example.shop.security.ProblemResponses.RestAuthenticationEntryPoint;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

import static org.springframework.security.web.util.matcher.AntPathRequestMatcher.antMatcher;

/**
 * Bài 3.4 – Cấu hình Spring Security cho REST API dùng JWT.
 *
 * Quy tắc được đọc từ TRÊN XUỐNG, quy tắc đầu tiên khớp sẽ thắng:
 *   /api/auth/**, /h2-console/**       → ai cũng vào được (permitAll)
 *   POST/PUT/DELETE /api/products/**    → chỉ ADMIN
 *   /api/admin/**                       → chỉ ADMIN
 *   còn lại                             → phải đăng nhập (authenticated)
 *
 * Thử: đăng nhập user/user123 rồi gọi DELETE /api/products/1 → 403; không gửi token → 401.
 */
@Configuration
@EnableMethodSecurity   // cho phép dùng @PreAuthorize trên method nếu cần
public class SecurityConfig {

    @Bean
    SecurityFilterChain filterChain(HttpSecurity http,
                                    JwtAuthFilter jwtAuthFilter,
                                    RestAuthenticationEntryPoint entryPoint,
                                    RestAccessDeniedHandler accessDeniedHandler) throws Exception {
        return http
                // API dùng token trong header, không dùng cookie session → không cần chống CSRF
                .csrf(AbstractHttpConfigurer::disable)
                // stateless: server không tạo HttpSession; mỗi request tự mang token
                .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                // H2 console chạy trong <iframe> → cho phép iframe cùng nguồn (chỉ để học)
                .headers(h -> h.frameOptions(f -> f.sameOrigin()))
                .authorizeHttpRequests(auth -> auth
                        // Dùng antMatcher vì app có 2 servlet (DispatcherServlet + H2 console);
                        // khi đó requestMatchers("chuỗi") không biết chuỗi thuộc servlet nào và báo lỗi.
                        .requestMatchers(antMatcher("/api/auth/**"), antMatcher("/h2-console/**"),
                                antMatcher("/error")).permitAll()
                        .requestMatchers(antMatcher(HttpMethod.POST, "/api/products/**")).hasRole("ADMIN")
                        .requestMatchers(antMatcher(HttpMethod.PUT, "/api/products/**")).hasRole("ADMIN")
                        .requestMatchers(antMatcher(HttpMethod.DELETE, "/api/products/**")).hasRole("ADMIN")
                        .requestMatchers(antMatcher("/api/admin/**")).hasRole("ADMIN")
                        .anyRequest().authenticated())
                .exceptionHandling(e -> e
                        .authenticationEntryPoint(entryPoint)        // 401
                        .accessDeniedHandler(accessDeniedHandler))   // 403
                // chạy JwtAuthFilter TRƯỚC filter đăng nhập mặc định của Spring
                .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class)
                .build();
    }

    /** BCrypt: hàm băm chậm có "muối" (salt) → cùng mật khẩu cho ra hash khác nhau mỗi lần. */
    @Bean
    PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    /** AuthenticationManager dùng UserDetailsService + PasswordEncoder ở trên để kiểm tra mật khẩu. */
    @Bean
    AuthenticationManager authenticationManager(AuthenticationConfiguration config) throws Exception {
        return config.getAuthenticationManager();
    }
}
