/* Ví dụ code ngắn cho câu hỏi kỹ thuật. Mỗi mục: [câu hỏi, ngôn ngữ, tiêu đề tiếng Việt, code] */
window.CODE_LIST = window.CODE_LIST || [];
window.CODE_LIST.push(
['What is a database index?', 'sql', 'Thêm index để tìm nhanh hơn', `-- Without an index: the database scans the whole table
SELECT * FROM orders WHERE customer_id = 42;

-- Add an index on the column we search by
CREATE INDEX idx_orders_customer_id ON orders (customer_id);

-- Check the plan: it should say "Index Scan" now
EXPLAIN SELECT * FROM orders WHERE customer_id = 42;`],

['How does an index speed up a query?', 'sql', 'Index dạng B-tree: nhảy thẳng tới dòng cần tìm', `-- B-tree index: the database jumps to the row, no full scan
CREATE INDEX idx_user_email ON users (email);

SELECT * FROM users WHERE email = 'a@b.com';          -- fast: O(log n)
SELECT * FROM users WHERE lower(email) = 'a@b.com';   -- index NOT used (function on the column)`],

['What is a transaction isolation level?', 'java', 'Chọn isolation level cho giao dịch', `@Transactional(isolation = Isolation.READ_COMMITTED)
public void transfer(long from, long to, BigDecimal amount) {
    // READ_COMMITTED: we never read data that is not committed yet
    // REPEATABLE_READ / SERIALIZABLE: safer, but slower
    accountRepo.withdraw(from, amount);
    accountRepo.deposit(to, amount);
}`],

['What is JWT?', 'java', 'Tạo và kiểm tra JWT (thư viện jjwt)', `// Create a token after login
String token = Jwts.builder()
        .subject("user-42")
        .claim("role", "ADMIN")
        .expiration(new Date(System.currentTimeMillis() + 15 * 60 * 1000))
        .signWith(secretKey)
        .compact();

// Verify it on every request
Claims claims = Jwts.parser().verifyWith(secretKey).build()
        .parseSignedClaims(token).getPayload();
String user = claims.getSubject();`],

['How does JWT authentication work?', 'java', 'Filter đọc và kiểm tra token mỗi request', `public class JwtFilter extends OncePerRequestFilter {
    @Override
    protected void doFilterInternal(HttpServletRequest req, HttpServletResponse res,
                                    FilterChain chain) throws IOException, ServletException {
        String header = req.getHeader("Authorization");          // "Bearer <token>"
        if (header != null && header.startsWith("Bearer ")) {
            Claims claims = jwtService.verify(header.substring(7));   // check signature and expiry
            // put the user into the security context here
        }
        chain.doFilter(req, res);
    }
}`],

['What is Spring Security?', 'java', 'Cấu hình quyền truy cập bằng SecurityFilterChain', `@Bean
SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
    http.authorizeHttpRequests(auth -> auth
            .requestMatchers("/public/**").permitAll()
            .requestMatchers("/admin/**").hasRole("ADMIN")
            .anyRequest().authenticated())
        .csrf(csrf -> csrf.disable());   // OK for a stateless API with tokens
    return http.build();
}`],

['How do you secure a REST API?', 'java', 'Xác thực token + phân quyền theo method', `http.authorizeHttpRequests(a -> a.anyRequest().authenticated())
    .oauth2ResourceServer(o -> o.jwt(Customizer.withDefaults()));   // check the token

@PreAuthorize("hasRole('ADMIN')")          // permission on the method
@DeleteMapping("/users/{id}")
public void delete(@PathVariable long id) { ... }

// Also: HTTPS, validate input with @Valid, rate limit, never log secrets`],

['What is a record in Java?', 'java', 'record: class dữ liệu bất biến, ngắn gọn', `public record Point(int x, int y) { }

Point p = new Point(1, 2);
System.out.println(p.x());   // 1
System.out.println(p);       // Point[x=1, y=2]
// equals, hashCode and toString are generated. The fields are final.`],

['What is the Stream API used for?', 'java', 'Lọc, đổi và gom dữ liệu bằng stream', `List<String> names = users.stream()
        .filter(u -> u.isActive())     // keep active users
        .map(User::getName)            // take the name
        .sorted()
        .toList();`],

['What is a deadlock?', 'java', 'Deadlock xảy ra thế nào và cách tránh', `// Thread A takes lock1 then lock2. Thread B takes lock2 then lock1.
// Each one waits for the other forever = deadlock.
synchronized (lock1) {
    synchronized (lock2) { /* work */ }
}

// Fix 1: every thread takes the locks in the SAME order (lock1, then lock2)
// Fix 2: use tryLock with a timeout
if (lock1.tryLock(1, TimeUnit.SECONDS)) {
    try { /* work */ } finally { lock1.unlock(); }
}
// To find it: jstack <pid> shows "Found one Java-level deadlock"`],

['What is rate limiting?', 'java', 'Giới hạn 100 request mỗi giây (Resilience4j)', `RateLimiterConfig config = RateLimiterConfig.custom()
        .limitForPeriod(100)                          // 100 calls
        .limitRefreshPeriod(Duration.ofSeconds(1))    // per second
        .timeoutDuration(Duration.ZERO)               // do not wait, reject at once
        .build();
RateLimiter limiter = RateLimiter.of("api", config);

if (!limiter.acquirePermission()) {
    return ResponseEntity.status(429).build();        // Too Many Requests
}`],

['What is CI/CD?', 'yaml', 'Pipeline đơn giản bằng GitHub Actions', `name: ci
on: [push]
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-java@v4
        with: { distribution: temurin, java-version: 17 }
      - run: mvn -B verify        # CI: build and run tests on every push
      - run: ./deploy.sh          # CD: deploy automatically if tests pass`],

['What is eventual consistency?', 'java', 'Dữ liệu các service nhất quán sau một lúc', `// Order service saves the order, then publishes an event
orderRepo.save(order);
kafka.send("order-created", order.getId());

// Stock service handles the event a little later.
// For a short time the stock number can be old. After the event is processed,
// all services agree = eventual consistency.`],

['What is the difference between PUT and PATCH?', 'java', 'PUT thay cả đối tượng, PATCH sửa một phần', `@PutMapping("/users/{id}")        // replace the WHOLE user
public User replace(@PathVariable long id, @RequestBody User user) { ... }

@PatchMapping("/users/{id}")      // change only the fields we send
public User update(@PathVariable long id, @RequestBody Map<String, Object> changes) { ... }`],

["What's the difference between a unit test and an integration test?", 'java', 'Unit test nhanh, integration test dùng Spring thật', `// Unit test: one class, no Spring, very fast
@Test
void totalIsSum() {
    assertEquals(30, new Cart().add(10).add(20).total());
}

// Integration test: real Spring context (and often a real database)
@SpringBootTest
class OrderIT {
    @Autowired OrderService service;

    @Test
    void savesOrder() { /* call the service, check the database */ }
}`],

['What is the difference between synchronized and ReentrantLock?', 'java', 'synchronized đơn giản, ReentrantLock linh hoạt hơn', `synchronized (this) { count++; }      // simple, unlocks by itself

ReentrantLock lock = new ReentrantLock();
lock.lock();
try { count++; }
finally { lock.unlock(); }            // you MUST unlock yourself

// ReentrantLock also has tryLock(timeout), fair mode, and interruptible lock`],

['How do you find a memory leak in a Java application?', 'java', 'Ví dụ leak và cách tìm bằng heap dump', `// Typical leak: a static collection that only grows
static final List<byte[]> CACHE = new ArrayList<>();
void handle() { CACHE.add(new byte[1024 * 1024]); }    // never removed

// How to find it (terminal):
//   jcmd <pid> GC.heap_dump /tmp/heap.hprof
//   open the file in Eclipse MAT -> "Leak Suspects"
// Start the app with:  -XX:+HeapDumpOnOutOfMemoryError`],

['How do you handle a slow SQL query?', 'sql', 'Xem plan, tìm Seq Scan, thêm index', `EXPLAIN ANALYZE
SELECT * FROM orders WHERE customer_id = 42 ORDER BY created_at DESC LIMIT 20;
-- Look for "Seq Scan" on a big table -> it needs an index

CREATE INDEX idx_orders_customer_created ON orders (customer_id, created_at DESC);`],

['How do you test a Spring Boot application?', 'java', 'Test controller với @WebMvcTest', `@WebMvcTest(UserController.class)
class UserControllerTest {
    @Autowired MockMvc mvc;
    @MockBean UserService service;

    @Test
    void returnsUser() throws Exception {
        when(service.find(1L)).thenReturn(new User(1L, "An"));
        mvc.perform(get("/users/1"))
           .andExpect(status().isOk())
           .andExpect(jsonPath("$.name").value("An"));
    }
}`],

['How do you deploy without downtime?', 'yaml', 'Rolling update trên Kubernetes', `apiVersion: apps/v1
kind: Deployment
spec:
  replicas: 3
  strategy:
    type: RollingUpdate
    rollingUpdate: { maxUnavailable: 0, maxSurge: 1 }   # always keep 3 pods ready
  template:
    spec:
      containers:
        - name: app
          readinessProbe:          # send traffic only when the app is ready
            httpGet: { path: /actuator/health/readiness, port: 8080 }`],

['How do you monitor a service in production?', 'yaml', 'Bật Actuator + metric tùy chỉnh', `# application.yml
management:
  endpoints:
    web:
      exposure:
        include: health,metrics,prometheus

// Custom metric with Micrometer
meterRegistry.counter("orders.created").increment();
// Prometheus collects it, Grafana shows it, an alert fires when it looks bad`],

['Why do we use database migration tools like Flyway?', 'sql', 'Mỗi thay đổi DB là một file có version', `-- src/main/resources/db/migration/V2__add_phone_to_users.sql
ALTER TABLE users ADD COLUMN phone VARCHAR(20);

-- Flyway runs each file once, in version order, and records it in a history table.
-- Every environment (dev, test, prod) gets the same database structure.`],

['Why do we write unit tests?', 'java', 'Test bắt lỗi sớm và giúp sửa code an toàn', `@Test
void discountIsTenPercent() {
    assertEquals(90.0, new PriceService().applyDiscount(100.0, 10), 0.001);
}
// If someone breaks the rule later, this test fails at once.
// Tests catch bugs early and make refactoring safe.`]
);
