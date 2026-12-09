# Tổng hợp kiến thức Java — học nhanh

Gộp từ buổi 1 (Handbook), buổi 2 + cheatsheet (79 câu), buổi 3 (DriveLearn).
Ký hiệu level: **[J]** junior · **[M]** middle · **[S]** senior/TL. Junior học hết [J] trước, rồi [M].
Mỗi ý: câu trả lời ngắn → ⚠️ bẫy hay gặp.

**Công thức trả lời mọi câu:** định nghĩa 1 câu → cơ chế chạy thế nào → khi nào dùng / không dùng → ví dụ thật (số liệu, thư viện, kết quả).

---

## 1. Java platform & Core Java

- **[J] JDK / JRE / JVM:** JDK để build (javac, tool), JVM để chạy bytecode, JRE = JVM + thư viện. Container chỉ cần runtime.
- **[J] Code chạy thế nào:** `.java` → javac → bytecode `.class` → JVM thông dịch → **JIT** biên dịch code "nóng" ra mã máy. → Vì vậy service chậm phút đầu, sau đó nhanh (cần warm-up).
- **[J] equals() và hashCode():** hashCode chọn bucket, equals chọn phần tử. Override cả hai, nếu không HashMap/HashSet tìm sai. ⚠️ Không dùng field thay đổi được hoặc id còn null trước khi save.
- **[J] String immutable:** an toàn khi chia sẻ giữa thread, làm key cho map; **string pool** tránh trùng literal. Nối chuỗi trong vòng lặp → dùng `StringBuilder`.
- **[J] Exception:** checked (bắt buộc xử lý) vs unchecked (RuntimeException). Thực tế: dùng unchecked cho lỗi nghiệp vụ, **một global handler** (`@RestControllerAdvice`), log một lần. ⚠️ `catch (Exception e) {}` hoặc log cùng lỗi ở mọi tầng.
- **[J] Maven vs Gradle:** quản lý dependency + build. Xung đột version: Maven chọn bản **gần nhất**, Gradle chọn bản **cao nhất** → ghim version bằng BOM, xem `mvn dependency:tree`.
- **[M] Layered jar + Docker:** dependency nằm ở layer riêng được cache → mỗi lần deploy chỉ đẩy code của mình.

## 2. Modern Java (8 → 21/25)

- **[J] LTS:** 8, 11, 17, 21, 25. **Spring Boot 3 cần Java 17+.** Dự án mới: 21 hoặc 25.
- **[J] Java 8:** lambda, Stream, Optional, `java.time`.
- **[J] Stream:** dùng cho pipeline dữ liệu rõ ràng; vòng lặp thường cho đoạn code nóng. ⚠️ `parallelStream()` trong REST endpoint — dùng chung 1 pool nhỏ cho mọi request → gần như không bao giờ dùng trên server.
- **[J] Optional:** chỉ dùng làm **giá trị trả về**, không dùng cho field/parameter. ⚠️ gọi `.get()` không kiểm tra.
- **[M] record / sealed / pattern matching:** record cho dữ liệu (DTO, value object), sealed cho tập trạng thái đóng, `switch` pattern để compiler báo thiếu case. ⚠️ Không dùng record làm JPA entity.
- **[M] Virtual threads (Java 21):** làm việc **chờ** I/O rẻ đi, không làm tính toán nhanh hơn. Không pool chúng. Bật bằng `spring.threads.virtual.enabled=true`. ⚠️ Bật lên rồi bỏ hết giới hạn → DB sập vì quá nhiều connection. Pinning với `synchronized` đã được sửa ở Java 24.

## 3. JVM: bộ nhớ, GC, container

- **[J] Bộ nhớ:** **Heap** (object, chia young/old), **Stack** (biến local, mỗi thread một stack), **Metaspace** (class). Object mới sinh ở young gen → sống lâu thì lên old gen.
- **[J] GC:** tự dọn object không còn được tham chiếu. **G1** là mặc định (mục tiêu pause 200 ms); **ZGC** khi heap lớn và cần độ trễ thấp. Chứng minh GC gây chậm: đối chiếu GC log / JFR với thời điểm p99 tăng.
- **[M] JVM trong container:** JVM đọc giới hạn cgroup (`UseContainerSupport` bật mặc định). Heap tối đa = `MaxRAMPercentage` (mặc định **25%** → nên đặt **70–75%**).
- **[M] Pod bị OOMKilled (exit 137) dù heap ổn:** container tính **toàn bộ** bộ nhớ JVM = heap + metaspace + thread stack + buffer native. ⚠️ Chỉ biết "tăng -Xmx".
- **[M] Công cụ:** `jcmd` (thread dump, heap info, GC), JConsole / VisualVM, **JFR** để profile, MAT để đọc heap dump, NMT cho bộ nhớ native.
- **[S] Memory leak:** so sánh old-gen sau mỗi lần GC theo thời gian; nghi phạm số 1 là cache không giới hạn, ThreadLocal, listener không gỡ.

## 4. Concurrency

- **[J] `volatile`:** đảm bảo **nhìn thấy** (visibility) và thứ tự, **không** đảm bảo nguyên tử. `count++` trên volatile **không** thread-safe (đọc → cộng → ghi). → Dùng `AtomicInteger` (CAS) hoặc `LongAdder` khi tranh chấp cao.
- **[J] Chọn khóa:** Atomic cho 1 biến · `synchronized` cho khối đơn giản · `ReentrantLock` khi cần timeout / tryLock.
- **[J] Singleton bean có thread-safe không?** Chỉ khi **không có state** — Spring dùng chung 1 instance cho mọi request.
- **[M] ConcurrentHashMap:** khóa theo từng bin + CAS. Cập nhật nguyên tử bằng `computeIfAbsent` / `merge`.
- **[M] Thread pool:** CPU-bound ≈ số core; I/O-bound = core × (1 + thời gian chờ / thời gian tính). Luôn dùng **hàng đợi có giới hạn** + chính sách từ chối. ⚠️ `Executors.newFixedThreadPool(10)` có hàng đợi vô hạn → quá tải thì hết RAM.
- **[M] Semaphore:** giới hạn số người dùng cùng lúc một tài nguyên khan hiếm (DB, API bên ngoài).
- **[M] Deadlock:** 2 thread giữ khóa và chờ khóa của nhau. Phát hiện: thread dump (`jcmd <pid> Thread.print`). Phòng: **luôn lấy khóa theo cùng thứ tự**, dùng timeout.
- **[M] ThreadLocal leak:** pool tái sử dụng thread → luôn `remove()` trong `finally`.
- **[M] CompletableFuture:** dùng executor riêng, timeout cho mọi future, xử lý lỗi ở một chỗ. ⚠️ Chạy lệnh blocking trên `ForkJoinPool.commonPool()`.

## 5. Spring Core & Spring Boot

- **[J] IoC / DI:** container tạo và nối các bean; **constructor injection** giúp phụ thuộc rõ ràng, dễ test, field `final`.
- **[J] Hai bean cùng interface:** app không khởi động được → chọn bằng `@Primary` hoặc `@Qualifier`, hoặc inject `List<...>`.
- **[J] Spring vs Spring Boot:** Boot = Spring + auto-configuration + server nhúng + starter. Auto-config là các class có `@Conditional...`; **bean của bạn luôn thắng**; `--debug` xem vì sao bean được tạo.
- **[J] 3 tầng:** Controller (nhận HTTP, validate, trả DTO) → Service (nghiệp vụ, `@Transactional`) → Repository (truy cập DB).
- **[J] Annotation hay dùng:** `@SpringBootApplication`, `@RestController`, `@Service`, `@Repository`, `@Component`, `@Configuration` + `@Bean`, `@Value` / `@ConfigurationProperties`, `@Transactional`, `@Valid`.
- **[J] Bean scope:** singleton (mặc định), prototype, request, session.
- **[M] Abstraction "ổ cắm và phích cắm":** code phụ thuộc interface (`CacheManager`, `DataSource`…) → đổi Caffeine sang Redis chỉ cần đổi cấu hình.
- **[M] Spring Boot 2 → 3:** Java 17, **javax → jakarta**, Spring Security 6 (bean `SecurityFilterChain`, bỏ `WebSecurityConfigurerAdapter`), Hibernate 6, Micrometer Tracing thay Sleuth. Cách làm: lên 2.7 trước, dùng **OpenRewrite**, test sau mỗi bước.

## 6. Spring AOP và `@Transactional`

- **[M] AOP:** Spring bọc bean bằng một **proxy**; proxy chạy code thêm trước/sau method. Một cơ chế này đứng sau `@Transactional`, `@Cacheable`, `@Async`, `@Retryable`, `@PreAuthorize`.
- **[M] `@Transactional` âm thầm không chạy khi:**
  1. Gọi từ method khác **trong cùng class** (self-invocation, không đi qua proxy).
  2. Method **private**.
  3. Ném **checked exception** (mặc định chỉ rollback với RuntimeException).
  ⚠️ Đổi sang public nhưng vẫn gọi bằng `this.`.

## 7. Data & JPA

- **[J] JPA vs Hibernate vs Spring Data JPA:** JPA là chuẩn, Hibernate là bản cài đặt, Spring Data JPA sinh repository từ interface.
- **[J] N+1:** 1 query lấy danh sách + N query lấy quan hệ (ví dụ 1 trang chạy 301 query). Sửa: `JOIN FETCH` / `@EntityGraph`, projection, `default_batch_fetch_size`, test đếm số query. ⚠️ Đổi hết sang EAGER.
- **[J] Lazy vs Eager:** để mọi quan hệ LAZY, fetch rõ ràng theo từng use case, trả DTO. `LazyInitializationException` = truy cập quan hệ lazy sau khi session đóng. Tắt Open Session in View.
- **[M] Optimistic vs Pessimistic lock:** mặc định optimistic (`@Version`, xung đột thì retry/từ chối); pessimistic (`SELECT … FOR UPDATE`) cho dòng rất "nóng"; hoặc **update có điều kiện**: `UPDATE … SET stock = stock - 1 WHERE stock > 0`. ⚠️ Đọc → kiểm tra → ghi mà không có khóa → bán quá số vé.
- **[M] Isolation level:** dùng mặc định (READ COMMITTED) + khóa rõ ràng cho các case cần.
- **[M] Connection pool (HikariCP):** kích thước theo **DB**, không theo số user: khởi điểm ≈ số core DB × 2 + số đĩa (8 core → ~17). Lỗi "Connection is not available… 30000ms" → tìm ai giữ connection lâu (transaction dài, gọi API trong transaction). ⚠️ Tăng pool lên 500.
- **[M] Schema migration:** **Flyway** (hoặc Liquibase), kiểu expand-and-contract (thêm cột mới → chuyển dữ liệu → bỏ cột cũ), backfill theo batch.
- **[S] Bảng quá lớn:** partition theo exam/thời gian, **keyset pagination** thay vì OFFSET.
- **[S] Báo cáo nặng:** chạy trên read replica (`@Transactional(readOnly = true)` + routing datasource).

## 8. Caching

- **[J] Spring Cache:** `@Cacheable` (đọc cache, không có thì gọi method rồi lưu), `@CachePut` (cập nhật), `@CacheEvict` (xóa).
- **[M] Local (Caffeine) vs phân tán (Redis):** Caffeine nhanh nhất, nhưng mỗi pod một bản → giá đổi thì pod khác vẫn trả dữ liệu cũ. Redis dùng chung giữa các pod nhưng tốn network. → "Redis luôn nhanh hơn local cache" là **sai**.
- **[M] Quy tắc:** luôn có TTL; `sync=true` chống **cache stampede** (nhiều request cùng lúc đập vào DB khi cache hết hạn); client Redis mặc định là Lettuce.

## 9. Messaging & Kafka

- **[M] Thứ tự:** chỉ đảm bảo **trong một partition**. Cùng **key** → cùng partition → đúng thứ tự. Chọn key theo thứ tự nghiệp vụ (ví dụ `orderId`, `userId`).
- **[M] Consumer group:** trong một group, **mỗi partition chỉ được tối đa 1 consumer đọc**.
  - Số consumer > số partition → consumer thừa **ngồi chơi**.
  - Số consumer < số partition → một consumer đọc nhiều partition.
  - Thêm/bớt pod → **rebalance** (chia lại partition). Dùng cooperative-sticky để giảm gián đoạn.
  - Số pod của **producer** không ảnh hưởng chia partition.
- **[M] Delivery:** thực tế là **at-least-once** → **sẽ có message trùng** → consumer phải **idempotent** (lưu id event đã xử lý, hoặc upsert). Idempotent producer bật mặc định từ Kafka 3.0. Exactly-once chỉ đúng **bên trong Kafka**. ⚠️ Tuyên bố exactly-once end-to-end với DB và email.
- **[M] Message lỗi mãi:** retry có giới hạn (có backoff) → **dead-letter topic (DLT)** → cảnh báo → có đường replay. Spring Kafka: `DefaultErrorHandler`.
- **[M] Bền dữ liệu:** `acks=all`, replication factor 3, `min.insync.replicas=2`.
- **[M] Consumer lag:** xử lý từng record quá chậm / ít consumer / rebalance liên tục. Sửa: batch listener + ghi DB theo batch, tăng concurrency (tối đa = số partition), xử lý trong `max.poll.interval.ms`.
- **[M] Kafka vs RabbitMQ:** Kafka cho luồng event, giữ lại để replay; RabbitMQ cho hàng đợi công việc có routing.
- **[S] Outbox (chống dual write):** lưu đơn rồi publish Kafka → đôi khi mất event. Sửa: ghi dữ liệu **và** event vào bảng outbox **trong cùng transaction**; relay (polling hoặc Debezium/CDC) publish sau.

## 10. Real-time push

- **[M] SSE vs WebSocket:** SSE (`SseEmitter`) cho server → client một chiều, qua HTTP thường, tự reconnect; WebSocket khi cần hai chiều.
- **[S] Scale nhiều pod:** event sinh ở pod A nhưng kết nối của user ở pod B → fan-out qua **Redis pub/sub** hoặc Kafka để mọi pod nhận. Sticky session không giải quyết được. Reconnect bù event bằng `Last-Event-ID`. (Áp dụng tương tự cho WebSocket.)

## 11. Security

- **[J] 401 vs 403:** 401 = chưa xác thực (chưa đăng nhập); 403 = đã xác thực nhưng không có quyền.
- **[J] Mật khẩu:** băm bằng bcrypt/argon2 (adaptive hashing), không mã hóa; secret để trong vault, không commit.
- **[J] SQL injection:** dùng parameter / prepared statement, không nối chuỗi SQL.
- **[M] Spring Security:** filter chain; REST API dùng resource server + **JWT**; `@PreAuthorize` cho quy tắc nghiệp vụ. Đăng nhập dùng **OIDC** với identity provider (Keycloak), không tự viết auth.
- **[M] Cookie-based app, GET chạy nhưng POST bị 403:** do **CSRF** — thiếu CSRF token.
- **[M] IDOR:** đổi id trên URL là xem được dữ liệu người khác → kiểm tra quyền sở hữu ở mọi bản ghi, test bằng 2 user.

## 12. Resilience & kiến trúc

- **[M] Retry nguy hiểm:** lần gọi đầu có thể **đã thành công** trước khi timeout → retry thanh toán = trừ tiền 2 lần. Chỉ retry thao tác idempotent hoặc gửi **Idempotency-Key**; có backoff + jitter. ⚠️ Retry mọi exception kể cả lỗi validate.
- **[M] Service chậm kéo sập service khác:** **timeout trước**, rồi circuit breaker, bulkhead (Resilience4j).
- **[M] Gọi đồng bộ hay event:** gọi khi **cần câu trả lời**; publish event khi bên kia **chỉ cần biết**.
- **[M] Trace request qua nhiều service:** Micrometer Tracing + OpenTelemetry, trace id trong mọi log và header Kafka.
- **[M] Version API:** chỉ thêm, không phá; buộc phá thì tạo version mới + thời gian deprecate.
- **[S] Monolith / modular monolith / microservices:** bắt đầu bằng **modular monolith** (Spring Modulith), tách service khi tải/team/deploy thật sự khác nhau và ranh giới đã sạch.
- **[S] Nhất quán dữ liệu giữa service:** **Saga** (các bước + bước hoàn tác/compensation) + outbox + idempotency.

## 13. Testing & chất lượng code

- **[J] Kim tự tháp test:** nhiều unit test (JUnit 5 + Mockito), test theo slice (`@WebMvcTest`, `@DataJpaTest`), ít test full (`@SpringBootTest` + **Testcontainers** với DB thật).
- **[J] Code review kiểm tra gì:** đúng nghiệp vụ, truy cập dữ liệu (N+1, transaction), bảo mật, test. Style để linter lo.
- **[M] Coverage:** là mức sàn, không phải mục tiêu; mutation testing đo độ mạnh của test.
- **[M] Gọi service ngoài:** WireMock cho HTTP, Testcontainers cho hạ tầng.
- **[S] Ép luật kiến trúc:** ArchUnit / Modulith test chạy trong CI.

## 14. Build, deploy, vận hành

- **[J] Docker image tốt:** layered jar hoặc Buildpacks, base image gọn, chạy non-root, cấu hình RAM theo container.
- **[M] Probe:** **readiness** = sẵn sàng nhận traffic chưa; **liveness** = có bị treo không (treo thì restart). ⚠️ Đưa DB vào liveness → DB chập chờn là restart mọi pod. Actuator: `/actuator/health/liveness`, `/readiness`.
- **[M] Tắt không mất request:** graceful shutdown, hạ readiness trước, `preStop` delay.
- **[M] Monitor:** RED (Rate, Errors, Duration), metric JVM và pool, trace, log có cấu trúc.
- **[M] CI/CD:** mỗi PR build + test + scan; release tự động, canary hoặc có duyệt.
- **[S] Playbook sự cố:**
  - CPU 100%: tìm thread nóng (`top -H` + thread dump), loại trừ GC, rồi profile bằng JFR — trước khi restart.
  - OOMKilled 137: đo bộ nhớ native, đặt heap theo %.
  - Thread starvation (CPU thấp nhưng request xếp hàng, mọi thread Tomcat WAITING): blocking I/O → virtual threads + giới hạn tài nguyên.

## 15. System design (mẫu từ DriveLearn)

- **[S] Cách làm 6 bước:** làm rõ yêu cầu → **ước lượng tải bằng số** → vẽ luồng chính → điểm nghẽn → xử lý lỗi/trùng → trade-off.
- **[S] Tải đột biến (500k user cùng lúc):** ghi vào **Kafka trước**, chỉ báo "đã lưu" sau khi Kafka xác nhận (`acks=all`); DB ghi sau theo batch. Giới hạn việc mỗi pod (Semaphore, trả 429 + Retry-After), scale trước giờ cao điểm.
- **[S] Payment idempotent:** header **Idempotency-Key**, lưu key + kết quả với **unique constraint**, retry trả lại kết quả cũ; saga cho nhiều bước; **đối soát (reconciliation)** hằng đêm với nhà cung cấp.
- **[S] Rate limiter:** token bucket trong Redis ở gateway (Bucket4j), trả 429 + Retry-After.
- **[S] Multi-tenant:** chung schema + cột `tenant_id` + filter bắt buộc mọi query (Hibernate filter, PostgreSQL RLS làm lớp thứ hai).
- **[S] Upload file lớn:** presigned multipart upload thẳng lên S3, worker xử lý bất đồng bộ.
- **[S] Scale DB:** đọc → cache + replica; ghi → batch + partition; sharding là cuối cùng.

---

## Số cần nhớ

| Số | Ý nghĩa |
|---|---|
| 8 · 11 · 17 · 21 · 25 | Java LTS |
| 17+ | Java tối thiểu cho Spring Boot 3 |
| 25% → 70–75% | `MaxRAMPercentage` mặc định → nên đặt trong container |
| 200 ms | Mục tiêu pause mặc định của G1 |
| core DB × 2 (+ đĩa) | Kích thước pool khởi điểm |
| RF 3 · min ISR 2 · acks=all | Kafka không mất dữ liệu |
| exit 137 | Container giết vì vượt giới hạn RAM |

## Tên thư viện nên nói

Pool: **HikariCP** · Migration: **Flyway** · Cache: **Caffeine**, **Redis** (Lettuce) · Messaging: **Spring Kafka**, Debezium · Resilience: **Resilience4j** · Rate limit: **Bucket4j** · Job: Spring Batch, **ShedLock** · Observability: **Micrometer**, OpenTelemetry · Profiling: **JFR** · Test: JUnit 5, Mockito, **Testcontainers**, WireMock, ArchUnit · Nâng cấp: **OpenRewrite**

## Lộ trình học theo level

- **Junior:** mục 1, 2, 3 (phần [J]), 4 (volatile, lock, singleton), 5, 7 (N+1, lazy), 8 (Spring Cache), 11 ([J]), 13 ([J]).
- **Middle:** thêm toàn bộ [M]: AOP/`@Transactional`, locking, pool, Kafka, retry, probe, Docker.
- **Senior/TL:** thêm [S]: outbox, saga, playbook sự cố, system design.
