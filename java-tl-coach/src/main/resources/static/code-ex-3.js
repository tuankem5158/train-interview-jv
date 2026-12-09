window.CODE_LIST = window.CODE_LIST || [];
window.CODE_LIST.push(
['Have you ever worked with Kafka?', 'java', 'Producer và consumer cơ bản', `kafkaTemplate.send("orders", order.getId(), json);      // producer

@KafkaListener(topics = "orders", groupId = "billing")   // consumer
public void onOrder(String json) { /* process the order */ }`],

['Have you used Docker?', 'dockerfile', 'Dockerfile đóng gói ứng dụng Spring Boot', `FROM eclipse-temurin:17-jre
COPY target/app.jar /app/app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "/app/app.jar"]

# build:  docker build -t my-app .
# run:    docker run -p 8080:8080 my-app`],

['How did you use Redis in your projects?', 'java', 'Lưu dữ liệu có thời hạn (TTL) trong Redis', `redisTemplate.opsForValue().set("session:42", token, Duration.ofMinutes(30));   // with TTL
String value = redisTemplate.opsForValue().get("session:42");
// We used Redis for cache, sessions and rate limiting.`],

['Are you familiar with Kubernetes?', 'yaml', 'Deployment tối giản trên Kubernetes', `apiVersion: apps/v1
kind: Deployment
metadata:
  name: my-app
spec:
  replicas: 3                  # run 3 copies
  selector:
    matchLabels: { app: my-app }
  template:
    metadata:
      labels: { app: my-app }
    spec:
      containers:
        - name: app
          image: my-app:1.0
          ports: [{ containerPort: 8080 }]`],

['How would you design a URL shortener?', 'java', 'Tạo mã ngắn rồi redirect', `String code = Base62.encode(counter.nextId());       // e.g. id 125 -> "21"
repo.save(new ShortUrl(code, longUrl));

@GetMapping("/{code}")
ResponseEntity<Void> go(@PathVariable String code) {
    String url = repo.findByCode(code).getLongUrl();
    return ResponseEntity.status(302).location(URI.create(url)).build();   // 302 redirect
}`],

['Design a point system for our booking app. Every ten dollars gives ten points.', 'java', 'Tính điểm bằng BigDecimal (không dùng double cho tiền)', `// every 10 dollars = 10 points. Use BigDecimal for money, never double.
int points = amount.divideToIntegralValue(BigDecimal.TEN).intValue() * 10;
// amount 35.50 -> 3 * 10 = 30 points`],

['How would you make this API faster?', 'java', 'Cache, phân trang, index', `@Cacheable("products")                        // 1. cache hot data
public Product find(long id) { /* ... */ }

Page<Product> list(Pageable p) {                // 2. paginate: never return everything
    return repo.findAll(p);
}
// 3. add database indexes   4. fix N+1 queries   5. compress responses`],

['Would you use Redis or a local cache here?', 'java', 'Cache cục bộ (Caffeine) so với Redis dùng chung', `// Local cache (Caffeine): fastest, but each instance has its own copy
Cache<Long, User> cache = Caffeine.newBuilder()
        .maximumSize(10_000)
        .expireAfterWrite(Duration.ofMinutes(5))
        .build();

// Redis: shared by all instances and survives restarts, but it is a network call`],

['What is the CAP theorem?', 'java', 'Khi mạng bị chia cắt: chọn đúng hay chọn luôn sẵn sàng', `// During a network partition we must choose:
// CP: reject the request, so the data stays correct
throw new ServiceUnavailableException();
// AP: answer with possibly old data, so the service stays up
return cache.get(id);`],

['Would you choose SQL or NoSQL for this project?', 'sql', 'SQL: cấu trúc chặt, join. NoSQL: linh hoạt, dễ mở rộng', `-- SQL: strict structure, joins, transactions
SELECT o.id, c.name FROM orders o JOIN customers c ON c.id = o.customer_id;

// NoSQL (for example MongoDB): flexible document, easy to scale out
{ "id": 1, "customer": { "name": "An" }, "items": [ { "sku": "A1", "qty": 2 } ] }`],

['JWT or server sessions, which one would you use?', 'java', 'Session lưu trạng thái ở server, JWT mang trạng thái trong token', `// Session: the server keeps the state
// (when we scale to many instances we need shared storage, for example Redis)
session.setAttribute("user", user);

// JWT: the token carries the state, so the server stays stateless
String token = Jwts.builder().subject("user-42").signWith(key).compact();`]
);

/* ghép danh sách thành map theo câu hỏi, kiểm tra trùng khóa */
window.CODE_EX = {};
window.CODE_LIST.forEach(r => { window.CODE_EX[r[0]] = { lang: r[1], title: r[2], code: r[3] }; });
