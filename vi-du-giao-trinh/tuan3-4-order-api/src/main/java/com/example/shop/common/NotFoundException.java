package com.example.shop.common;

import org.springframework.http.HttpStatus;

/** Bài 3.3 – Không tìm thấy tài nguyên (resource not found) → HTTP 404. */
public class NotFoundException extends BusinessException {

    public NotFoundException(String resource, Object id) {
        super(resource.toUpperCase() + "_NOT_FOUND", HttpStatus.NOT_FOUND,
              "Không tìm thấy " + resource + " id=" + id);
    }
}
