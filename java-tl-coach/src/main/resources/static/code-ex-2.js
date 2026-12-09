window.CODE_LIST = window.CODE_LIST || [];
window.CODE_LIST.push(
['What is dependency injection?', 'java', 'Constructor injection trong Spring', `@Service
public class OrderService {
    private final PaymentClient payment;            // the dependency

    public OrderService(PaymentClient payment) {    // Spring gives it to us
        this.payment = payment;
    }
}
// No "new PaymentClient()" inside the class. In a test we can pass a mock instead.`],

['What does the Transactional annotation do?', 'java', '@Transactional: lỗi thì rollback cả hai thao tác', `@Transactional
public void placeOrder(Order order) {
    orderRepo.save(order);
    stockRepo.decrease(order.getItemId());   // if this throws a RuntimeException...
}                                            // ...the order save is rolled back too`],

['What happens when you call a Transactional method?', 'java', 'Gọi method trong cùng class thì không có transaction', `@Service
class A {
    @Transactional
    public void save() { /* ... */ }   // Spring wraps the call in a proxy: begin, then commit or rollback

    public void other() {
        this.save();                   // PROBLEM: a call inside the same class skips the proxy,
    }                                  // so no transaction starts
}`],

['What do you mean by idempotent?', 'java', 'Gửi cùng Idempotency-Key hai lần chỉ xử lý một lần', `@PostMapping("/payments")
public Payment pay(@RequestHeader("Idempotency-Key") String key,
                   @RequestBody PayRequest req) {
    return paymentRepo.findByKey(key)                       // same key again -> same result
            .orElseGet(() -> paymentRepo.save(charge(key, req)));   // no second charge
}`],

['Can you explain what a thread pool is?', 'java', 'Dùng lại một nhóm thread cố định', `ExecutorService pool = Executors.newFixedThreadPool(4);   // 4 reusable threads
for (int i = 0; i < 10; i++) {
    int id = i;
    pool.submit(() ->
        System.out.println("task " + id + " on " + Thread.currentThread().getName()));
}
pool.shutdown();    // 10 tasks, but only 4 threads are created`],

['What is a race condition?', 'java', 'count++ không atomic nên có thể sai kết quả', `int count = 0;
// Two threads run this 1000 times each. count++ is NOT atomic,
// so the result can be less than 2000.
count++;

AtomicInteger safe = new AtomicInteger();
safe.incrementAndGet();     // atomic: the result is always 2000`],

['What is the N plus one problem?', 'java', 'N+1 query và cách sửa bằng join fetch', `// N+1: 1 query for the orders + 1 more query for the items of EACH order
List<Order> orders = orderRepo.findAll();
orders.forEach(o -> o.getItems().size());

// Fix: load everything in one query
@Query("select o from Order o join fetch o.items")
List<Order> findAllWithItems();`],

['What is a consumer group in Kafka?', 'java', 'Các instance cùng groupId chia nhau partition', `@KafkaListener(topics = "orders", groupId = "billing-service")
public void handle(String message) { /* ... */ }

// Start 3 instances with the same groupId: Kafka shares the partitions between them.
// A service with a different groupId gets its own full copy of the messages.`],

['What is a circuit breaker?', 'java', 'Resilience4j: dịch vụ lỗi thì dùng fallback', `@CircuitBreaker(name = "payment", fallbackMethod = "fallback")
public String callPayment() {
    return restClient.get().uri("/pay").retrieve().body(String.class);
}

public String fallback(Throwable t) {          // used when the circuit is OPEN
    return "Payment is busy, please try again later";
}`],

['What is garbage collection?', 'java', 'Object không còn tham chiếu thì được thu hồi', `Object a = new Object();   // created on the heap
a = null;                  // no reference now -> the garbage collector can free it

// Useful JVM options:   -Xmx512m   -XX:+UseG1GC   -Xlog:gc`],

['How does garbage collection work?', 'java', 'GC tìm object không còn được dùng', `// The GC starts from "roots" (local variables, static fields, running threads).
// Objects it can reach are alive. All other objects are garbage.
List<String> list = new ArrayList<>();
list.add("a");
list = null;          // the list and "a" can no longer be reached -> collected

// See what the GC does:  java -Xlog:gc -jar app.jar`],

['What is a dead-letter topic?', 'java', 'Message lỗi được chuyển sang topic .DLT', `@Bean
DefaultErrorHandler errorHandler(KafkaTemplate<Object, Object> template) {
    var recoverer = new DeadLetterPublishingRecoverer(template);   // sends to "<topic>.DLT"
    return new DefaultErrorHandler(recoverer, new FixedBackOff(1000L, 3));   // retry 3 times first
}`],

["What's the difference between an interface and an abstract class?", 'java', 'Interface là hợp đồng, abstract class có thể có trạng thái', `interface Payable { void pay(); }          // a contract; a class can implement many

abstract class Account implements Payable {
    protected BigDecimal balance;          // an abstract class can hold state
    public abstract void pay();
    public BigDecimal getBalance() { return balance; }
}`],

['ArrayList or LinkedList, which one is better?', 'java', 'Thực tế gần như luôn dùng ArrayList', `List<Integer> a = new ArrayList<>();    // array inside: get(i) is O(1), small and fast
a.get(1000);

List<Integer> l = new LinkedList<>();   // nodes inside: get(i) is O(n)
l.get(1000);
// In practice use ArrayList almost always.`],

['How is optimistic locking different from pessimistic locking?', 'java', '@Version (lạc quan) và khóa dòng (bi quan)', `// Optimistic: no database lock. A version column detects a conflict.
@Entity
class Account {
    @Id Long id;
    @Version Long version;
    BigDecimal balance;
}

// Pessimistic: lock the row (SELECT ... FOR UPDATE)
@Lock(LockModeType.PESSIMISTIC_WRITE)
@Query("select a from Account a where a.id = :id")
Account lockById(@Param("id") Long id);`],

["What's the difference between a requests and a limits setting in Kubernetes?", 'yaml', 'requests là phần giữ chỗ, limits là mức tối đa', `resources:
  requests:          # what the scheduler reserves for the pod
    cpu: "250m"
    memory: "512Mi"
  limits:            # the maximum; above the memory limit the pod is killed (OOMKilled)
    cpu: "500m"
    memory: "1Gi"`],

['What is the difference between authentication and authorization?', 'java', 'Authentication: bạn là ai. Authorization: bạn được làm gì', `// Authentication: who are you?  (login, token check)
Authentication auth = authManager.authenticate(
        new UsernamePasswordAuthenticationToken("an", "secret"));

// Authorization: what are you allowed to do?
@PreAuthorize("hasRole('ADMIN')")
public void deleteUser(long id) { /* ... */ }`],

['How is a checked exception different from an unchecked exception?', 'java', 'Checked bắt buộc xử lý, unchecked thì không', `// Checked: the compiler forces you to handle it
String read() throws IOException {
    return Files.readString(Path.of("a.txt"));
}

// Unchecked (RuntimeException): no forced handling
int x = Integer.parseInt("abc");     // throws NumberFormatException`],

['How does HashMap work?', 'java', 'put/get dùng hashCode và equals', `Map<String, Integer> map = new HashMap<>();
map.put("java", 1);     // hash("java") decides the bucket
map.get("java");        // same hash -> same bucket -> equals() finds the key

// Two keys in one bucket = collision: they are kept in a list (or a tree if it is long).
// Keys must have a correct hashCode() and equals().`],

['How does Kafka make sure that messages are not lost?', 'java', 'Cấu hình producer, topic và consumer', `// Producer
props.put(ProducerConfig.ACKS_CONFIG, "all");                // wait for all in-sync replicas
props.put(ProducerConfig.ENABLE_IDEMPOTENCE_CONFIG, true);   // no duplicates when it retries

// Topic:     replication.factor=3, min.insync.replicas=2
// Consumer:  enable.auto.commit=false, commit the offset AFTER processing`],

['How does a connection pool work?', 'yaml', 'HikariCP: mượn kết nối, dùng, trả lại', `# application.yml (HikariCP is the default pool in Spring Boot)
spring:
  datasource:
    hikari:
      maximum-pool-size: 10        # max connections kept open
      connection-timeout: 3000     # ms to wait for a free connection

// Borrow, use, return. No new TCP connection and login each time.
try (Connection c = dataSource.getConnection()) { /* query */ }   // close() returns it to the pool`],

['Why do we need a connection pool?', 'yaml', 'Dùng lại kết nối thay vì mở mới mỗi lần', `# Opening a database connection is slow (network + login).
# A pool keeps some connections open and reuses them.
spring:
  datasource:
    hikari:
      maximum-pool-size: 10`],

['How does lazy loading work in Hibernate?', 'java', 'Dữ liệu liên quan chỉ được tải khi truy cập lần đầu', `@Entity
class Order {
    @OneToMany(fetch = FetchType.LAZY)   // default for collections
    private List<Item> items;            // not loaded yet: it is a proxy
}

order.getItems().size();   // the query runs HERE, on the first access (needs an open session)`],

['Why not use eager loading?', 'java', 'Ưu tiên LAZY, tải những gì cần cho từng query', `@ManyToOne(fetch = FetchType.LAZY)    // prefer LAZY
private Customer customer;
// EAGER loads it every time, even when we do not need it
// -> extra queries and more memory`],

['Is it a good idea to use eager loading?', 'java', 'Eager loading thường gây thêm query không cần thiết', `@ManyToOne(fetch = FetchType.LAZY)    // prefer LAZY
private Customer customer;

// When we need the data, ask for it in the query:
@Query("select o from Order o join fetch o.customer where o.id = :id")
Order findWithCustomer(@Param("id") Long id);`],

['How does Spring create a bean?', 'java', 'Spring tạo object và nối dependency khi khởi động', `@Component                       // Spring finds this class while scanning...
class EmailSender { }

@Configuration
class AppConfig {
    @Bean                         // ...or we create the bean by hand
    Clock clock() { return Clock.systemUTC(); }
}
// At startup Spring creates the objects, wires the dependencies,
// and keeps them in the container.`],

['Why is String immutable?', 'java', 'String không đổi nên an toàn khi dùng chung', `String s = "java";
s.toUpperCase();          // returns a NEW string; s is still "java"
s = s.toUpperCase();      // now s points to "JAVA"

// Immutable = safe to share between threads, can be cached,
// and safe to use as a HashMap key.`],

['Why do we use a cache?', 'java', '@Cacheable: lần đầu đọc DB, các lần sau đọc cache', `@Cacheable("users")                     // 1st call reads the DB, next calls read the cache
public User findById(long id) { return userRepo.findById(id).orElseThrow(); }

@CacheEvict(value = "users", key = "#user.id")    // remove old data when it changes
public void update(User user) { /* ... */ }`],

['Why is a duplicate message a problem?', 'java', 'Consumer idempotent: bỏ qua message đã xử lý', `@KafkaListener(topics = "payments", groupId = "billing")
public void handle(PaymentEvent e) {
    if (processedRepo.existsById(e.id())) return;      // already done -> skip the duplicate
    billingService.charge(e);
    processedRepo.save(new Processed(e.id()));         // ideally in the same transaction
}`],

['Imagine a message is processed twice. What happens?', 'java', 'Cách chặn xử lý trùng', `public void handle(PaymentEvent e) {
    if (processedRepo.existsById(e.id())) return;      // seen before -> do nothing
    billingService.charge(e);                          // without the check: charged twice!
    processedRepo.save(new Processed(e.id()));
}`],

['Why did you migrate to Spring Boot 3?', 'java', 'Spring Boot 3 cần Java 17 và dùng Jakarta', `// Spring Boot 3: Java 17+ and Jakarta EE
// before:  import javax.persistence.Entity;
import jakarta.persistence.Entity;
// also: javax.servlet -> jakarta.servlet, javax.validation -> jakarta.validation`]
);
