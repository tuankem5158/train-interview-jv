package com.example.shop.common;

import org.springframework.http.HttpStatus;

/** Bài 3.3 – Dữ liệu bị trùng (duplicate), ví dụ username đã tồn tại → HTTP 409 Conflict. */
public class DuplicateException extends BusinessException {

    public DuplicateException(String field, Object value) {
        super("DUPLICATE_" + field.toUpperCase(), HttpStatus.CONFLICT,
              field + " '" + value + "' đã tồn tại");
    }
}
