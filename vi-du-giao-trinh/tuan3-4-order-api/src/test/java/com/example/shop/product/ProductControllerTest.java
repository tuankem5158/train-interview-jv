package com.example.shop.product;

import com.example.shop.common.NotFoundException;
import com.example.shop.config.SecurityConfig;
import com.example.shop.product.dto.ProductRequest;
import com.example.shop.product.dto.ProductResponse;
import com.example.shop.security.JwtService;
import com.example.shop.security.ProblemResponses.RestAccessDeniedHandler;
import com.example.shop.security.ProblemResponses.RestAuthenticationEntryPoint;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Import;
import org.springframework.data.domain.PageImpl;
import org.springframework.http.MediaType;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Bài 4.2 – Test tầng web (slice test) với @WebMvcTest + MockMvc.
 *
 * @WebMvcTest chỉ nạp phần web: controller, @RestControllerAdvice, filter, Spring Security.
 * KHÔNG nạp service/repository/DB → ta thay ProductService bằng mock (@MockBean).
 * Mục tiêu: kiểm tra URL, mã trạng thái, validation, phân quyền, JSON trả về.
 *
 * @Import(SecurityConfig...) để dùng đúng luật bảo mật của app (401/403 thật).
 * @WithMockUser giả lập một user đã đăng nhập mà không cần token thật.
 *
 * Ghi chú phiên bản: Spring Boot 3.3 dùng @MockBean; từ 3.4 đổi thành @MockitoBean.
 * Chạy riêng: ./mvnw test -Dtest=ProductControllerTest
 */
@WebMvcTest(ProductController.class)
@Import({SecurityConfig.class, RestAuthenticationEntryPoint.class, RestAccessDeniedHandler.class})
class ProductControllerTest {

    @Autowired MockMvc mvc;

    @MockBean ProductService productService;
    // JwtAuthFilter (là một Filter) được @WebMvcTest nạp vào nên cần 2 phụ thuộc của nó:
    @MockBean JwtService jwtService;
    @MockBean UserDetailsService userDetailsService;

    @Test
    void anonymousGets401() throws Exception {
        mvc.perform(get("/api/products"))
           .andExpect(status().isUnauthorized())
           .andExpect(jsonPath("$.code").value("UNAUTHORIZED"));
    }

    @Test
    @WithMockUser(roles = "USER")
    void userCanListProducts() throws Exception {
        when(productService.list(eq(null), any()))
                .thenReturn(new PageImpl<>(List.of(new ProductResponse(1L, "Bàn phím", 100, 5))));

        mvc.perform(get("/api/products"))
           .andExpect(status().isOk())
           .andExpect(jsonPath("$.content[0].name").value("Bàn phím"))
           .andExpect(jsonPath("$.page.totalElements").value(1));
    }

    @Test
    @WithMockUser(roles = "USER")
    void returns404WhenProductMissing() throws Exception {
        when(productService.get(99L)).thenThrow(new NotFoundException("product", 99L));

        mvc.perform(get("/api/products/99"))
           .andExpect(status().isNotFound())
           .andExpect(jsonPath("$.code").value("PRODUCT_NOT_FOUND"));
    }

    @Test
    @WithMockUser(roles = "USER")
    void userCannotCreateProduct403() throws Exception {
        mvc.perform(post("/api/products").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"Loa\",\"price\":100,\"stock\":1}"))
           .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(roles = "USER")
    void userCannotDeleteProduct403() throws Exception {
        mvc.perform(delete("/api/products/1"))
           .andExpect(status().isForbidden())
           .andExpect(jsonPath("$.code").value("FORBIDDEN"));
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void adminGets400WhenBodyInvalid() throws Exception {
        mvc.perform(post("/api/products").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"\",\"price\":-5,\"stock\":1}"))
           .andExpect(status().isBadRequest())
           .andExpect(jsonPath("$.code").value("VALIDATION_FAILED"))
           .andExpect(jsonPath("$.errors.name").exists())
           .andExpect(jsonPath("$.errors.price").exists());
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void adminCreates201() throws Exception {
        when(productService.create(any(ProductRequest.class)))
                .thenReturn(new ProductResponse(10L, "Loa", 500, 3));

        mvc.perform(post("/api/products").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"Loa\",\"price\":500,\"stock\":3}"))
           .andExpect(status().isCreated())
           .andExpect(jsonPath("$.id").value(10));
    }
}
