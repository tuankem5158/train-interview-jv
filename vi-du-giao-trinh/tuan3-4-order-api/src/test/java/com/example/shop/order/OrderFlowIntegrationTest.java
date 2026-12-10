package com.example.shop.order;

import com.example.shop.product.Product;
import com.example.shop.product.ProductRepository;
import com.example.shop.user.Role;
import com.example.shop.user.User;
import com.example.shop.user.UserRepository;
import com.jayway.jsonpath.JsonPath;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Bài 4.4 – Kiểm thử tích hợp (integration test): chạy CẢ ứng dụng thật (security, JPA, H2)
 * và gọi API như một client thật, kể cả lấy token JWT thật.
 *
 * Kịch bản giống thu-api.sh:
 *   đăng nhập → tạo đơn 201 → hết hàng 409 (và kho KHÔNG bị trừ = rollback) → USER xóa sản phẩm 403
 *   → không token 401 → sai mật khẩu 401.
 *
 * Dự án thật thường dùng Testcontainers để chạy PostgreSQL thật trong Docker khi test;
 * ở đây dùng H2 cho nhẹ, không cần Docker.
 *
 * Chạy riêng: ./mvnw test -Dtest=OrderFlowIntegrationTest
 */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class OrderFlowIntegrationTest {

    @Autowired MockMvc mvc;
    @Autowired UserRepository userRepository;
    @Autowired ProductRepository productRepository;
    @Autowired PasswordEncoder passwordEncoder;

    private Long plentyId;   // còn nhiều hàng
    private Long scarceId;   // chỉ còn 1

    @BeforeEach
    void setUp() {
        if (!userRepository.existsByUsername("it_user")) {
            userRepository.save(new User("it_user", passwordEncoder.encode("it_pass1"), Role.USER));
            userRepository.save(new User("it_admin", passwordEncoder.encode("it_pass1"), Role.ADMIN));
        }
        plentyId = productRepository.save(new Product("Sổ tay", 50_000, 10)).getId();
        scarceId = productRepository.save(new Product("Bút ký", 900_000, 1)).getId();
    }

    private String login(String username) throws Exception {
        String body = mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"" + username + "\",\"password\":\"it_pass1\"}"))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        return "Bearer " + JsonPath.read(body, "$.token");
    }

    private int stockOf(Long id) {
        return productRepository.findById(id).orElseThrow().getStock();
    }

    @Test
    void createOrder201AndStockDecreases() throws Exception {
        mvc.perform(post("/api/orders").header("Authorization", login("it_user"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"items\":[{\"productId\":" + plentyId + ",\"quantity\":2}]}"))
           .andExpect(status().isCreated())
           .andExpect(jsonPath("$.total").value(100_000));

        assertThat(stockOf(plentyId)).isEqualTo(8);
    }

    @Test
    void outOfStockRollsBackEverything() throws Exception {
        // dòng 1 đủ hàng (sẽ bị trừ trong bộ nhớ), dòng 2 thiếu hàng → cả đơn bị hủy
        mvc.perform(post("/api/orders").header("Authorization", login("it_user"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"items\":[{\"productId\":" + plentyId + ",\"quantity\":3},"
                                + "{\"productId\":" + scarceId + ",\"quantity\":5}]}"))
           .andExpect(status().isConflict())
           .andExpect(jsonPath("$.code").value("OUT_OF_STOCK"));

        assertThat(stockOf(plentyId)).as("rollback: dòng 1 không bị trừ kho").isEqualTo(10);
        assertThat(stockOf(scarceId)).isEqualTo(1);
    }

    @Test
    void userCannotDeleteProduct403() throws Exception {
        mvc.perform(delete("/api/products/" + plentyId).header("Authorization", login("it_user")))
           .andExpect(status().isForbidden());
    }

    @Test
    void userCannotCallAdminEndpoint403ButAdminCan() throws Exception {
        mvc.perform(get("/api/admin/orders/n-plus-1-demo").header("Authorization", login("it_user")))
           .andExpect(status().isForbidden());
        mvc.perform(get("/api/admin/orders/n-plus-1-demo?mode=joinfetch").header("Authorization", login("it_admin")))
           .andExpect(status().isOk())
           .andExpect(jsonPath("$.mode").value("joinfetch"));
    }

    @Test
    void adminDeletingProductUsedInOrderGets409() throws Exception {
        mvc.perform(post("/api/orders").header("Authorization", login("it_user"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"items\":[{\"productId\":" + plentyId + ",\"quantity\":1}]}"))
           .andExpect(status().isCreated());

        mvc.perform(delete("/api/products/" + plentyId).header("Authorization", login("it_admin")))
           .andExpect(status().isConflict())
           .andExpect(jsonPath("$.code").value("DATA_INTEGRITY"));
    }

    @Test
    void noToken401() throws Exception {
        mvc.perform(get("/api/orders/me"))
           .andExpect(status().isUnauthorized());
    }

    @Test
    void invalidToken401() throws Exception {
        mvc.perform(get("/api/orders/me").header("Authorization", "Bearer abc.def.ghi"))
           .andExpect(status().isUnauthorized());
    }

    @Test
    void wrongPassword401() throws Exception {
        mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"it_user\",\"password\":\"sai_mat_khau\"}"))
           .andExpect(status().isUnauthorized())
           .andExpect(jsonPath("$.code").value("BAD_CREDENTIALS"));
    }
}
