package com.example.shop.security;

import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ProblemDetail;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.web.AuthenticationEntryPoint;
import org.springframework.security.web.access.AccessDeniedHandler;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.net.URI;

/**
 * Bài 3.4 – Trả lỗi 401 và 403 dạng JSON ProblemDetail (giống format của GlobalExceptionHandler).
 *
 * Lỗi bảo mật xảy ra trong filter, TRƯỚC khi request tới controller, nên @RestControllerAdvice
 * không bắt được. Spring Security có 2 "móc" (hook) riêng:
 *   - AuthenticationEntryPoint: chưa xác thực (authentication) – không có/sai token → 401 Unauthorized
 *   - AccessDeniedHandler: đã đăng nhập nhưng thiếu quyền (authorization)          → 403 Forbidden
 */
public final class ProblemResponses {

    private ProblemResponses() { }

    static void write(ObjectMapper mapper, HttpServletRequest req, HttpServletResponse res,
                      HttpStatus status, String code, String detail) throws IOException {
        ProblemDetail pd = ProblemDetail.forStatusAndDetail(status, detail);
        pd.setInstance(URI.create(req.getRequestURI()));
        pd.setProperty("code", code);
        res.setStatus(status.value());
        res.setContentType(MediaType.APPLICATION_PROBLEM_JSON_VALUE);
        res.setCharacterEncoding("UTF-8");
        mapper.writeValue(res.getOutputStream(), pd);
    }

    /** 401: "Bạn là ai?" – chưa đăng nhập hoặc token sai/hết hạn. */
    @Component
    public static class RestAuthenticationEntryPoint implements AuthenticationEntryPoint {
        private final ObjectMapper mapper;

        public RestAuthenticationEntryPoint(ObjectMapper mapper) { this.mapper = mapper; }

        @Override
        public void commence(HttpServletRequest req, HttpServletResponse res, AuthenticationException ex)
                throws IOException {
            write(mapper, req, res, HttpStatus.UNAUTHORIZED, "UNAUTHORIZED",
                  "Cần đăng nhập: gửi header Authorization: Bearer <token>");
        }
    }

    /** 403: "Tôi biết bạn là ai, nhưng bạn không được làm việc này." */
    @Component
    public static class RestAccessDeniedHandler implements AccessDeniedHandler {
        private final ObjectMapper mapper;

        public RestAccessDeniedHandler(ObjectMapper mapper) { this.mapper = mapper; }

        @Override
        public void handle(HttpServletRequest req, HttpServletResponse res, AccessDeniedException ex)
                throws IOException {
            write(mapper, req, res, HttpStatus.FORBIDDEN, "FORBIDDEN",
                  "Tài khoản không đủ quyền cho thao tác này");
        }
    }
}
