package com.example.shop.common;

import org.springframework.http.HttpStatus;

/**
 * Bài 3.3 – Lớp gốc cho lỗi nghiệp vụ (business exception).
 *
 * Nối tiếp Tuần 1, Bài 1.12 (Exception):
 * - Kế thừa RuntimeException (unchecked) nên @Transactional sẽ ROLLBACK khi lỗi này bay ra.
 *   Nếu dùng checked exception, Spring mặc định KHÔNG rollback.
 * - Mang theo mã lỗi (code) và HTTP status để GlobalExceptionHandler chuyển thành response,
 *   service chỉ việc "throw", không cần biết gì về HTTP.
 */
public abstract class BusinessException extends RuntimeException {

    private final String code;
    private final HttpStatus status;

    protected BusinessException(String code, HttpStatus status, String message) {
        super(message);
        this.code = code;
        this.status = status;
    }

    public String getCode() { return code; }

    public HttpStatus getStatus() { return status; }
}
