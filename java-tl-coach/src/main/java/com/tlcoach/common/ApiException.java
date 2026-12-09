package com.tlcoach.common;

import org.springframework.http.HttpStatus;

/** Lỗi nghiệp vụ trả về cho client dạng {"error": "..."} cùng mã HTTP tương ứng. */
public class ApiException extends RuntimeException {
    private final HttpStatus status;

    public ApiException(HttpStatus status, String message) {
        super(message);
        this.status = status;
    }

    public HttpStatus getStatus() {
        return status;
    }
}
