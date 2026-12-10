# Mở rộng B – Spring & dữ liệu chuyên sâu (code mẫu)

Một project Spring Boot 3.3.5 (Java 17) gồm 7 bài cho phần [Mở rộng B](../../giao-trinh-java-spring.html#mrB) của giáo trình. Mỗi bài có **class `main` riêng** trong package riêng (`bai1_transaction`, `bai2_locking`...). `@SpringBootApplication` chỉ quét (component scan) package của bài đó, nên entity, repository và bean của các bài không ảnh hưởng nhau.

- Database: **H2 in-memory**. Không cần Docker, PostgreSQL, Kafka hay Redis. Mỗi lần chạy là một DB trống mới.
- Không có web: mỗi bài chạy một kịch bản, in kết quả theo từng mục `=== ... ===` rồi tự thoát.
- Các tình huống tranh chấp (Bài 2, 4) dùng `CountDownLatch` để ép thứ tự giữa các thread, nên lần nào chạy cũng ra cùng kết quả.

## Cách chạy

Không cần cài Maven: `mvnw` (Maven Wrapper) tự tải Maven ở lần chạy đầu. Lần đầu cần mạng và mất vài phút để tải thư viện (Flyway, Actuator...); từ lần sau mỗi bài chạy khoảng 5–10 giây.

```bash
cd vi-du-giao-trinh/mo-rong-b-spring-data
./chay.sh 1                 # Linux / macOS / Git Bash
chay.bat 1                  # Windows cmd
```

Truyền thêm tham số cho Spring sau số bài, ví dụ `./chay.sh 3 --spring.jpa.properties.hibernate.default_batch_fetch_size=50`.

Lệnh đầy đủ mà script gọi bên trong (để hiểu, không cần gõ):

```bash
./mvnw -q spring-boot:run -Dspring-boot.run.main-class=com.example.springdata.bai1_transaction.Bai1App
```

Trong VS Code (có Extension Pack for Java) có thể mở file `BaiNApp.java` rồi bấm **Run** trên hàm `main`.

## Danh sách bài

| Bài | Mục trong giáo trình | Điều cần quan sát | Thử sửa |
|---|---|---|---|
| `./chay.sh 1` – `bai1_transaction/Bai1App.java` | [1. @Transactional chuyên sâu](../../giao-trinh-java-spring.html#mrB-tx) | Transaction chính rollback nhưng audit `REQUIRES_NEW` vẫn còn; checked exception vẫn commit, thêm `rollbackFor` thì rollback; cha nuốt lỗi của con `REQUIRED` → `UnexpectedRollbackException`, mất cả đơn cha; `this.saveThenFail()` không có transaction → 2 dòng còn lại; `@EventListener` "gửi email" cho đơn đã rollback, `AFTER_COMMIT` thì không | Đổi `PaymentCheckedException` thành `extends RuntimeException` rồi chạy lại mục 2. Đổi `logNew` sang `REQUIRED` và dự đoán mục 1 |
| `./chay.sh 2` – `bai2_locking/Bai2App.java` | [2. Optimistic vs Pessimistic locking, idempotency](../../giao-trinh-java-spring.html#mrB-lock) | Không khóa: A và B đều "mua OK", **ĐÃ BÁN = 2** cho 1 vé; `@Version`: SQL có `where id=? and version=?`, B nhận `ObjectOptimisticLockingFailureException`, retry thấy hết hàng; `FOR UPDATE`: B chờ ~500 ms rồi đọc stock = 0; atomic update: B cập nhật 0 dòng | Đặt vòng retry của B **bên trong** `tx.execute(...)` và giải thích vì sao không còn đúng. Bỏ `await(aCommitted)` ở kịch bản 1 rồi chạy vài lần |
| `./chay.sh 3` – `bai3_jpa/Bai3App.java` + `OrderSummary.java` | [3. Hiệu năng JPA nâng cao](../../giao-trinh-java-spring.html#mrB-jpa) | Số câu SQL: N+1 = 11, join fetch = 1, `@EntityGraph` = 1, `@BatchSize(5)` = 3; cảnh báo `HHH90003004` và SQL phân trang không có `fetch first`; cách sửa 2 câu có `fetch first ? rows only`; DTO projection 0 entity managed; import 5.000 dòng: không `clear()` thì 5.000 entity nằm trong context | Chạy với `--spring.jpa.properties.hibernate.default_batch_fetch_size=50` và xem mục 1 còn bao nhiêu câu. Thêm `--spring.jpa.properties.hibernate.query.fail_on_pagination_over_collection_fetch=true` để mục 5a thành lỗi |
| `./chay.sh 4` – `bai4_cache/Bai4App.java` | [5. Bộ nhớ đệm (Caching)](../../giao-trinh-java-spring.html#mrB-cache) | Lần đầu MISS (có dòng `[DB] SELECT`), sau đó HIT, số lần gọi DB không tăng; `@CacheEvict` → đọc lại thấy giá mới; evict trước commit + request chen ngang → **cache 100, DB 150 (STALE)**; evict `AFTER_COMMIT` → cache trống, lần đọc sau thấy 150 | Gọi `getById` từ một method khác **trong cùng** `ProductService` (self-invocation) và xem cache còn chạy không. Thêm `sync = true` vào `@Cacheable` |
| `./chay.sh 5` – `bai5_outbox/Bai5App.java` | [6. Messaging với Kafka, outbox](../../giao-trinh-java-spring.html#mrB-kafka) | Đơn rollback thì không có event; relay chết sau 2 message → lần sau gửi lại → broker có bản trùng; cùng key cùng partition, offset tăng dần; consumer bỏ qua bản trùng nhờ `processed_message`; message hỏng retry 3 lần rồi vào `order-events.DLT` | Bỏ dòng `jdbc.update("insert into processed_message ...")` trong `handle()` và đếm số hóa đơn. Đổi key từ `aggregateId` sang `eventId` và xem các event của cùng đơn nằm ở đâu |
| `./chay.sh 6` – `bai6_flyway/Bai6App.java` + `resources/db/bai6/V1…V3` | [4. Database: index, EXPLAIN, HikariCP, Flyway](../../giao-trinh-java-spring.html#mrB-db) | `flyway_schema_history` có V1, V2 rồi thêm V3; trước index: `tableScan`, đọc 50.001 dòng; sau index: dùng `IDX_ORDERS_CUST_STATUS_CREATED`, đọc ~50 dòng; chỉ lọc `status` hoặc `CAST(customer_id ...)` thì lại đọc gần toàn bảng; pool 3 connection → request thứ 4 lỗi `Connection is not available` sau ~1000 ms | Sửa nội dung `V1__...sql` đã chạy rồi chạy lại (DB in-memory nên vẫn chạy – giải thích vì sao với DB thật thì app không khởi động). Đổi thứ tự cột index thành `(status, customer_id, created_at)` trong V3 |
| `./chay.sh 7` – `bai7_observability/Bai7App.java` | [7. Observability](../../giao-trinh-java-spring.html#mrB-obs) | Health có `db`, nhóm liveness chỉ có `livenessState`; readiness `OUT_OF_SERVICE` khi đang chạy runner, `UP` ở mục 8; tag chung `application=order-service`; mean ~64 ms nhưng p99 ~900 ms; tag `userId` tạo 500 time series; log cùng request có cùng `[cid=...]`; quên `MDC.remove` → request sau mang cid cũ; thread async mất cid nếu không copy MDC | Thêm `--management.endpoint.health.group.readiness.include=readinessState,db` và xem mục 1. Đổi pattern log trong `application-bai7.yml` để in thêm `%X{traceId:-}` |

## Cấu trúc

```text
src/main/java/com/example/springdata/
├── bai1_transaction/Bai1App.java
├── bai2_locking/Bai2App.java
├── bai3_jpa/Bai3App.java, OrderSummary.java   # record DTO top-level để JPQL "select new ..." gọi được
├── bai4_cache/Bai4App.java
├── bai5_outbox/Bai5App.java
├── bai6_flyway/Bai6App.java
└── bai7_observability/Bai7App.java
src/main/resources/
├── application.yml          # cấu hình chung: H2, không web, log gọn, Flyway tắt
├── application-bai3.yml     # Hibernate statistics, JDBC batch
├── application-bai4.yml     # spring.cache.type=simple
├── application-bai6.yml     # bật Flyway (target=2), ddl-auto=validate, pool Hikari nhỏ
├── application-bai7.yml     # log pattern có correlation id, health probes, tag metric chung
└── db/bai6/V1__…, V2__…, V3__…   # migration Flyway của Bài 6
```

Mỗi `BaiNApp` gọi `app.setAdditionalProfiles("baiN")` để nạp thêm `application-baiN.yml` (nếu có). Nhờ vậy cấu hình riêng của bài nằm cạnh nhau, và vẫn có thể ghi đè bằng tham số dòng lệnh.

## Ghi chú

- **Repository lồng trong class**: các bài khai báo entity và repository ngay trong `BaiNApp` cho dễ đọc, nên cần `@EnableJpaRepositories(considerNestedRepositories = true)`. Project thật nên để mỗi entity/repository một file.
- **Tên entity**: class lồng có tên `Bai2App$Ticket`, nên các bài đặt `@Entity(name = "Ticket")` để JPQL viết gọn `from Ticket t`.
- **Bài 4 – đọc field qua proxy**: `ProductService` là proxy CGLIB (vì có `@Cacheable`, `@Transactional`). Đọc field trực tiếp từ bên ngoài sẽ ra `null`, nên bài dùng method `dbLoadCount()`.
- **H2 khác PostgreSQL**: `EXPLAIN ANALYZE` của H2 in `tableScan` / tên index và `scanCount`; PostgreSQL in `Seq Scan` / `Index Scan`, `Rows Removed by Filter`, `actual time`. Cách đọc giống nhau. V1 cố ý không khai báo FOREIGN KEY vì H2 (và MySQL) tự tạo index cho cột FK, sẽ làm lẫn kết quả EXPLAIN; PostgreSQL thì không tự tạo index cho cột FK.
- **Bài 5 không dùng Kafka thật**: "broker" là một `List` chia 3 partition trong bộ nhớ, relay chạy tay thay cho `@Scheduled`, retry/DLT viết tay thay cho `DefaultErrorHandler` + `DeadLetterPublishingRecoverer`. Mục đích là thấy rõ luồng dữ liệu; code Spring Kafka thật có trong giáo trình.
- **Số đo thời gian** (ms ở Bài 2, 3, 6) thay đổi giữa các lần chạy và giữa các máy; điều cần chú ý là chênh lệch, không phải con số tuyệt đối.
- Flyway 10.10 (đi kèm Boot 3.3.5) báo H2 2.2.224 "newer than this version of Flyway"; cảnh báo này đã được tắt trong `application-bai6.yml` vì không ảnh hưởng bài học.
