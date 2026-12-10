package com.example.shop.common;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.security.core.AuthenticationException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.util.Map;
import java.util.stream.Collectors;

/**
 * Bài 3.3 – Xử lý lỗi toàn cục (global exception handling).
 *
 * Mọi exception bay ra từ controller/service đều đi qua đây và được đổi thành ProblemDetail
 * (chuẩn RFC 7807), nên client luôn nhận cùng một định dạng JSON:
 *   { "type": "about:blank", "title": "Conflict", "status": 409, "detail": "...", "code": "OUT_OF_STOCK" }
 *
 * Điều cần quan sát: service KHÔNG có try/catch nào. Nó chỉ throw, phần còn lại do class này lo.
 * (Lỗi 401/403 của Spring Security xảy ra TRƯỚC khi vào controller nên không đi qua đây;
 *  xem SecurityConfig: RestAuthenticationEntryPoint và RestAccessDeniedHandler.)
 */
@RestControllerAdvice
public class GlobalExceptionHandler {

    /** Mọi lỗi nghiệp vụ: 404, 409... lấy status và code từ chính exception. */
    @ExceptionHandler(BusinessException.class)
    ProblemDetail handleBusiness(BusinessException ex) {
        ProblemDetail pd = ProblemDetail.forStatusAndDetail(ex.getStatus(), ex.getMessage());
        pd.setProperty("code", ex.getCode());
        return pd;
    }

    /** Đăng nhập sai username/password (ném từ AuthService.login) → 401. */
    @ExceptionHandler(AuthenticationException.class)
    ProblemDetail handleBadLogin(AuthenticationException ex) {
        ProblemDetail pd = ProblemDetail.forStatusAndDetail(HttpStatus.UNAUTHORIZED, "Sai username hoặc password");
        pd.setProperty("code", "BAD_CREDENTIALS");
        return pd;
    }

    /** Vi phạm ràng buộc DB, ví dụ xóa sản phẩm đã có trong đơn hàng (khóa ngoại) → 409. */
    @ExceptionHandler(DataIntegrityViolationException.class)
    ProblemDetail handleIntegrity(DataIntegrityViolationException ex) {
        ProblemDetail pd = ProblemDetail.forStatusAndDetail(HttpStatus.CONFLICT,
                "Dữ liệu đang được tham chiếu ở nơi khác (ví dụ sản phẩm đã có trong đơn hàng)");
        pd.setProperty("code", "DATA_INTEGRITY");
        return pd;
    }

    /** Tham số sai, ví dụ ?mode=abc ở endpoint N+1 → 400 thay vì 500. */
    @ExceptionHandler(IllegalArgumentException.class)
    ProblemDetail handleIllegalArgument(IllegalArgumentException ex) {
        ProblemDetail pd = ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST, ex.getMessage());
        pd.setProperty("code", "BAD_REQUEST");
        return pd;
    }

    /** @Valid thất bại → 400 kèm danh sách lỗi theo từng field. */
    @ExceptionHandler(MethodArgumentNotValidException.class)
    ProblemDetail handleValidation(MethodArgumentNotValidException ex) {
        ProblemDetail pd = ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST, "Dữ liệu không hợp lệ");
        Map<String, String> errors = ex.getBindingResult().getFieldErrors().stream()
                .collect(Collectors.toMap(FieldError::getField,
                        fe -> fe.getDefaultMessage() == null ? "không hợp lệ" : fe.getDefaultMessage(),
                        (a, b) -> a));
        pd.setProperty("code", "VALIDATION_FAILED");
        pd.setProperty("errors", errors);
        return pd;
    }
}
