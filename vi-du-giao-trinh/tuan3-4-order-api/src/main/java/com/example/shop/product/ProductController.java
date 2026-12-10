package com.example.shop.product;

import com.example.shop.product.dto.ProductRequest;
import com.example.shop.product.dto.ProductResponse;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/**
 * Bài 3.2 – REST API cho sản phẩm. Quy ước RESTful:
 *
 *   GET    /api/products?name=ban&page=0&size=5&sort=price,desc  → 200 danh sách có phân trang
 *   GET    /api/products/{id}                                    → 200, hoặc 404
 *   POST   /api/products            (ADMIN)                      → 201 Created
 *   PUT    /api/products/{id}       (ADMIN)                      → 200
 *   DELETE /api/products/{id}       (ADMIN)                      → 204 No Content
 *
 * Controller rất mỏng: nhận HTTP, @Valid kiểm tra, gọi service, trả DTO. Không có logic nghiệp vụ.
 * Quyền ADMIN được kiểm tra trong SecurityConfig, trước khi request tới đây.
 */
@RestController
@RequestMapping("/api/products")
public class ProductController {

    private final ProductService productService;

    public ProductController(ProductService productService) {
        this.productService = productService;
    }

    @GetMapping
    public Page<ProductResponse> list(@RequestParam(required = false) String name,
                                      @PageableDefault(size = 10, sort = "id", direction = Sort.Direction.ASC)
                                      Pageable pageable) {
        return productService.list(name, pageable);
    }

    @GetMapping("/{id}")
    public ProductResponse get(@PathVariable Long id) {
        return productService.get(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ProductResponse create(@Valid @RequestBody ProductRequest req) {
        return productService.create(req);
    }

    @PutMapping("/{id}")
    public ProductResponse update(@PathVariable Long id, @Valid @RequestBody ProductRequest req) {
        return productService.update(id, req);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        productService.delete(id);
    }
}
