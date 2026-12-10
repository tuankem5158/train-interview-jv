# Tuần 3–4: Order Management API (Spring Boot 3)

Project mẫu chạy được cho Tuần 3 và Tuần 4 của giáo trình: truy cập dữ liệu bằng JPA (Spring Data JPA), REST API, xử lý lỗi toàn cục (global exception handling), bảo mật bằng Spring Security + JWT, kiểm thử (testing) và Docker.

Mỗi file Java mở đầu bằng comment "Bài X.Y – ..." giải thích **cần quan sát gì và vì sao**. Nên đọc code theo thứ tự trong bảng bên dưới.

## Yêu cầu

- Java 17 trở lên (`java -version`).
- Không cần cài Maven: dùng `./mvnw` (Linux/macOS) hoặc `mvnw.cmd` (Windows). Lần chạy đầu sẽ tải Maven và thư viện, cần mạng.
- Docker chỉ cần cho Bài 4.5.

## Chạy ứng dụng

```bash
cd tuan3-4-order-api
./mvnw spring-boot:run                 # Windows: mvnw.cmd spring-boot:run
```

Thấy dòng `=== Đã tạo dữ liệu mẫu ...` là app đã sẵn sàng ở http://localhost:8080.

Nếu cổng 8080 đang bận (lỗi `Port 8080 was already in use`), chạy cổng khác:

```bash
./mvnw spring-boot:run -Dspring-boot.run.arguments=--server.port=8090
```

**Tài khoản dev** (chỉ để học trên máy, tạo bởi `DataSeeder`):

| Username | Password | Vai trò |
|---|---|---|
| admin | admin123 | ADMIN |
| user | user123 | USER |
| lan | lan123 | USER |

Dữ liệu mẫu có 5 sản phẩm (sản phẩm id=5 "Webcam" chỉ còn 1 cái, dùng để thử lỗi hết hàng) và 4 đơn hàng. Dữ liệu nằm trong bộ nhớ: tắt app là mất, bật lại là về ban đầu.

**Xem bảng trong DB (H2 console):** mở http://localhost:8080/h2-console, điền JDBC URL `jdbc:h2:mem:shopdb`, user `sa`, mật khẩu để trống.

## Xem trực tiếp: 3 cách gọi API

1. **Script chạy cả kịch bản** (Linux/macOS/Git Bash, chỉ cần `curl`). Mở cửa sổ terminal thứ hai trong lúc app đang chạy:
   ```bash
   ./thu-api.sh
   BASE=http://localhost:8090 ./thu-api.sh   # nếu app chạy cổng 8090
   ```
   Mỗi bước in tiêu đề bài học, HTTP status thực tế, status mong đợi và JSON trả về. Chưa có bản `.bat` cho Windows: trên Windows hãy dùng Git Bash hoặc cách 2.
2. **VS Code REST Client**: cài extension "REST Client" (humao.rest-client), mở `requests.http`, bấm `Send Request` trên từng request theo thứ tự. Token được tự lấy từ request đăng nhập.
3. **Test tự động**: xem phần "Chạy test" bên dưới.

## Bài học → file → cách xem → điều cần quan sát

| Bài | File chính | Cách xem trực tiếp | Điều cần quan sát |
|---|---|---|---|
| 3.1 Entity và quan hệ (relationship) | `user/User.java`, `product/Product.java`, `order/Order.java`, `order/OrderItem.java` | H2 console: bảng `users`, `products`, `orders`, `order_items` | `@ManyToOne(fetch = LAZY)`, `@OneToMany(mappedBy, cascade, orphanRemoval)`, khóa ngoại nằm ở `order_items` |
| 3.1 Repository và query | `order/OrderRepository.java`, `product/ProductRepository.java` | `GET /api/products?name=chuột` | Spring Data sinh SQL từ tên method; JPQL dùng tên class/field, không dùng tên bảng |
| 3.1 Lỗi N+1 (N+1 query problem) | `order/NPlusOneDemoService.java`, `order/AdminOrderController.java` | `GET /api/admin/orders/n-plus-1-demo?mode=naive` rồi `mode=joinfetch`, `mode=entitygraph` (token ADMIN); hoặc `./mvnw test -Dtest=NPlusOneTest` | `sqlStatements`: naive = 12, join fetch = 1, entity graph = 1 (với dữ liệu mẫu). Console của app in từng câu `select` |
| 3.1 Vòng đời entity (entity lifecycle) | `src/test/.../product/EntityLifecycleTest.java` | `./mvnw test -Dtest=EntityLifecycleTest` | Transient → Managed → Detached → Removed; sửa entity Managed thì tự UPDATE (dirty checking), sửa entity Detached thì không |
| 3.2 REST API + DTO + validation | `product/ProductController.java`, `product/dto/*`, `order/OrderController.java`, `order/dto/OrderDtos.java` | `GET /api/products?page=0&size=3&sort=price,desc`; `POST /api/products` với `{"name":"","price":-5}` | Mã trạng thái 200/201/204/400; không bao giờ trả entity ra ngoài; `@Valid` chặn dữ liệu sai trước khi vào service |
| 3.3 Xử lý lỗi toàn cục | `common/BusinessException.java`, `common/GlobalExceptionHandler.java` | `GET /api/products/999` → 404; đặt hàng quá tồn kho → 409 | Service chỉ `throw`, không có try/catch; mọi lỗi trả cùng định dạng `ProblemDetail` có `code` |
| 3.4 Security + JWT | `config/SecurityConfig.java`, `security/JwtService.java`, `security/JwtAuthFilter.java`, `security/ProblemResponses.java`, `user/AuthService.java` | Không token → 401; USER xóa sản phẩm → 403; dán token vào https://jwt.io | 401 (chưa xác thực – authentication) khác 403 (không đủ quyền – authorization); payload JWT ai cũng đọc được, chỉ chữ ký là bí mật |
| 4.x Logic đặt hàng + transaction | `order/OrderService.java`, `product/Product.java` | Đặt `[{productId:2,quantity:1},{productId:5,quantity:5}]` → 409, rồi xem lại tồn kho id=2 | Một đơn = một transaction; lỗi ở dòng 2 làm dòng 1 cũng bị rollback |
| 4.1 Unit test (Mockito) | `src/test/.../order/OrderServiceTest.java` | `./mvnw test -Dtest=OrderServiceTest` | Không có Spring, không có DB; repository là mock; chạy trong vài mili giây |
| 4.2 Web slice test | `src/test/.../product/ProductControllerTest.java` | `./mvnw test -Dtest=ProductControllerTest` | `@WebMvcTest` + `MockMvc` kiểm tra URL, 400/401/403/404, JSON; `@WithMockUser` giả lập đăng nhập |
| 4.3 Test JPA | `EntityLifecycleTest.java`, `NPlusOneTest.java` | như trên | `@DataJpaTest` chỉ nạp phần JPA, tự rollback sau mỗi test |
| 4.4 Integration test | `src/test/.../order/OrderFlowIntegrationTest.java` | `./mvnw test -Dtest=OrderFlowIntegrationTest` | Chạy cả app thật, đăng nhập lấy JWT thật; kiểm tra 201/409/403/401 và tồn kho sau rollback |
| 4.5 Docker | `Dockerfile`, `docker-compose.yml`, `.env.example`, `src/main/resources/application-docker.yml` | Xem phần Docker bên dưới | Build nhiều giai đoạn (multi-stage); secret lấy từ `.env`, không ghi cứng trong code |

## Chạy test

```bash
./mvnw test                                    # tất cả (23 test)
./mvnw test -Dtest=NPlusOneTest                # một class
./mvnw test -Dtest=OrderFlowIntegrationTest#outOfStockRollsBackEverything   # một method
```

`NPlusOneTest` in ra một dòng dạng `[N+1] 6 đơn hàng → naive: 12 câu SQL | join fetch: 1 | entity graph: 1`.

## Docker (Bài 4.5)

Cần Docker Desktop (hoặc Docker Engine) đang chạy.

```bash
cp .env.example .env          # rồi sửa DB_PASSWORD, JWT_SECRET (>= 32 ký tự)
docker compose up --build     # build image app, chạy PostgreSQL + app
docker compose down           # tắt (thêm -v để xóa luôn dữ liệu PostgreSQL)
```

Nếu cổng 8080 hoặc 5432 trên máy đã bận, bỏ dấu `#` ở dòng `APP_PORT` / `DB_PORT` trong `.env`. Profile `docker` dùng PostgreSQL và vẫn chạy `DataSeeder` ở lần đầu, nên tài khoản dev ở trên vẫn dùng được.

## Tự sửa để hiểu

Mỗi bài tập: sửa code, chạy lệnh, quan sát, rồi hoàn tác (`git checkout` hoặc sửa lại tay).

1. **Transaction**: xóa `@Transactional` ở `OrderService.create(...)`, chạy `./mvnw test -Dtest=OrderFlowIntegrationTest`. Test `createOrder201AndStockDecreases` fail (kho vẫn 10). Lý do: không có transaction bao ngoài, product đọc ra đã ở trạng thái Detached nên dirty checking không chạy.
2. **Rollback**: vẫn không có `@Transactional`, thêm `productRepository.save(product);` ngay sau `product.decreaseStock(...)`. Bây giờ `outOfStockRollsBackEverything` fail (kho còn 7 thay vì 10): dòng 1 đã lưu, dòng 2 lỗi nhưng không còn gì để rollback.
3. **N+1**: trong `OrderService.myOrders`, đổi `findMyOrders(username)` thành `findAll()` rồi lọc theo user bằng Stream. Gọi `GET /api/orders/me` và đếm câu `select` trong console.
4. **Phân quyền**: trong `SecurityConfig`, xóa dòng `.requestMatchers(antMatcher("/api/admin/**")).hasRole("ADMIN")`, chạy lại `thu-api.sh`: USER sẽ gọi được endpoint admin (bước cuối trả 200 thay vì 403).
5. **JWT**: lấy một token, sửa một ký tự ở phần giữa (payload) rồi gọi `GET /api/orders/me` → 401 vì chữ ký không còn khớp.
6. **Validation**: thêm `@Max(value = 10, message = "...")` cho `quantity` trong `OrderDtos.OrderLine`, đặt hàng số lượng 11 → 400.

## Cấu trúc thư mục

```text
src/main/java/com/example/shop/
├── ShopApplication.java
├── config/      SecurityConfig, JwtProperties, DataSeeder
├── security/    JwtService, JwtAuthFilter, ProblemResponses (401/403)
├── common/      BusinessException, NotFoundException, OutOfStockException, DuplicateException, GlobalExceptionHandler
├── user/        User, Role, UserRepository, AppUserDetailsService, AuthService, AuthController, AuthDtos
├── product/     Product, ProductRepository, ProductService, ProductController, dto/
└── order/       Order, OrderItem, OrderRepository, OrderService, OrderController,
                 NPlusOneDemoService, AdminOrderController, dto/
```
