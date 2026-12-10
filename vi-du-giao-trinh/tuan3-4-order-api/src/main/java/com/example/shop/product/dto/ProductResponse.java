package com.example.shop.product.dto;

import com.example.shop.product.Product;

/**
 * Bài 3.2 – DTO đầu ra. Vì sao KHÔNG trả thẳng entity Product ra JSON?
 *   1. Lộ cấu trúc DB (ví dụ trường version) và dễ lộ dữ liệu nhạy cảm khi entity thêm field mới.
 *   2. Entity có quan hệ LAZY → Jackson chạm vào sẽ gây LazyInitializationException hoặc lỗi N+1.
 *   3. Đổi bảng sẽ làm vỡ API của client. DTO giúp hai thứ thay đổi độc lập.
 */
public record ProductResponse(Long id, String name, long price, int stock) {

    public static ProductResponse from(Product p) {
        return new ProductResponse(p.getId(), p.getName(), p.getPrice(), p.getStock());
    }
}
