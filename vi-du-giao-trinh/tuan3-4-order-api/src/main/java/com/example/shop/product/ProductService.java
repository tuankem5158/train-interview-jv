package com.example.shop.product;

import com.example.shop.common.NotFoundException;
import com.example.shop.product.dto.ProductRequest;
import com.example.shop.product.dto.ProductResponse;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Bài 3.2 – Tầng service: logic nghiệp vụ (business logic) + ranh giới transaction.
 *
 * @Transactional(readOnly = true) ở mức class: mọi method mặc định chỉ đọc (Hibernate bỏ qua
 * dirty checking → nhanh hơn). Method ghi dữ liệu ghi đè bằng @Transactional thường.
 *
 * Nhớ Tuần 2 Bài 2.5: @Transactional chạy được là nhờ Spring bọc ProductService bằng proxy.
 * Controller gọi qua proxy nên transaction được mở/đóng đúng.
 */
@Service
@Transactional(readOnly = true)
public class ProductService {

    private final ProductRepository productRepository;

    public ProductService(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    public Page<ProductResponse> list(String name, Pageable pageable) {
        Page<Product> page = (name == null || name.isBlank())
                ? productRepository.findAll(pageable)
                : productRepository.findByNameContainingIgnoreCase(name, pageable);
        return page.map(ProductResponse::from);   // Page cũng có map() giống Stream
    }

    public ProductResponse get(Long id) {
        return ProductResponse.from(find(id));
    }

    @Transactional
    public ProductResponse create(ProductRequest req) {
        Product saved = productRepository.save(new Product(req.name(), req.price(), req.stock()));
        return ProductResponse.from(saved);
    }

    @Transactional
    public ProductResponse update(Long id, ProductRequest req) {
        Product p = find(id);                       // p đang Managed
        p.update(req.name(), req.price(), req.stock());
        return ProductResponse.from(p);             // không gọi save(): dirty checking tự UPDATE khi commit
    }

    @Transactional
    public void delete(Long id) {
        productRepository.delete(find(id));
        // flush ngay để lỗi khóa ngoại (sản phẩm đã có trong đơn hàng) bật ra ở đây dưới dạng
        // DataIntegrityViolationException → GlobalExceptionHandler trả 409, thay vì lỗi lúc commit.
        productRepository.flush();
    }

    private Product find(Long id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("product", id));   // Optional → 404
    }
}
