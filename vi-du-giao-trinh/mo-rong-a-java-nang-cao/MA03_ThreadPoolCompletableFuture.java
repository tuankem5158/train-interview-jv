import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;

/**
 * Bài A.3 – Thread pool có giới hạn (ThreadPoolExecutor) và CompletableFuture
 *
 * Chạy:  java MA03_ThreadPoolCompletableFuture.java      (cần Java 21: ~/.jdks/corretto-21.0.5/bin/java MA03_ThreadPoolCompletableFuture.java)
 *
 * Quan sát:
 *  1. Pool core=2, max=4, queue=4: 10 task gửi liền → 2 chạy ngay, 4 vào hàng đợi, 2 tạo thêm thread (max chỉ tăng
 *     khi queue ĐẦY), 2 task còn lại bị từ chối (RejectedExecutionException) với AbortPolicy.
 *  2. Với CallerRunsPolicy, task bị "tràn" chạy trên chính thread gọi (main) → bên gửi tự chậm lại (backpressure).
 *  3. Tên thread rõ ràng ("report-1"...) nhờ ThreadFactory → dễ đọc thread dump.
 *  4. 3 lời gọi độc lập (300/200/100 ms) chạy song song bằng supplyAsync + allOf: tổng ≈ 300 ms, không phải 600 ms.
 *  5. orTimeout + exceptionally trả giá trị dự phòng; completeOnTimeout trả giá trị mặc định; thenCombine gộp 2 kết quả;
 *     thenCompose nối bước phụ thuộc; lỗi được bọc trong CompletionException khi join().
 *  6. shutdown() + awaitTermination() để dừng pool gọn gàng.
 */
public class MA03_ThreadPoolCompletableFuture {

    record Product(long id, String name) {}
    record Price(long productId, long amount) {}
    record Stock(long productId, int quantity) {}
    record ProductPage(Product product, Price price, Stock stock) {}

    static ThreadPoolExecutor boundedPool(String prefix, RejectedExecutionHandler policy) {
        AtomicInteger seq = new AtomicInteger();
        ThreadFactory named = r -> new Thread(r, prefix + "-" + seq.incrementAndGet());
        return new ThreadPoolExecutor(
                2, 4,                                   // core, max
                60, TimeUnit.SECONDS,                   // thread thừa sống 60s rồi bị thu hồi
                new ArrayBlockingQueue<>(4),            // hàng đợi CÓ GIỚI HẠN
                named, policy);
    }

    static void sleep(long ms) {
        try { Thread.sleep(ms); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
    }

    static void shutdownGracefully(ExecutorService pool) throws InterruptedException {
        pool.shutdown();                                       // ngừng nhận task mới
        if (!pool.awaitTermination(5, TimeUnit.SECONDS)) {     // chờ task đang chạy xong
            pool.shutdownNow();                                // quá hạn → interrupt
        }
    }

    // Giả lập các service chậm
    static Product findProduct(long id) { sleep(300); return new Product(id, "Bàn phím"); }
    static Price findPrice(long id)     { sleep(200); return new Price(id, 590_000); }
    static Stock findStock(long id)     { sleep(100); return new Stock(id, 12); }

    public static void main(String[] args) throws Exception {
        System.out.println("=== 1. ThreadPoolExecutor core=2, max=4, queue=4, AbortPolicy: gửi 10 task ===");
        ThreadPoolExecutor pool = boundedPool("report", new ThreadPoolExecutor.AbortPolicy());
        List<String> rejected = new ArrayList<>();
        for (int i = 1; i <= 10; i++) {
            int id = i;
            try {
                pool.execute(() -> sleep(300));
                System.out.printf("  task %2d nhận → poolSize=%d, queue=%d%n", id, pool.getPoolSize(), pool.getQueue().size());
            } catch (RejectedExecutionException e) {
                rejected.add("task " + id);
            }
        }
        System.out.println("  Bị từ chối: " + rejected + " → trả lỗi 503/429 thay vì để hàng đợi phình vô hạn");
        System.out.println("  (Executors.newFixedThreadPool dùng hàng đợi KHÔNG giới hạn → quá tải thì latency tăng rồi OOM)");
        shutdownGracefully(pool);

        System.out.println("\n=== 2. CallerRunsPolicy: task tràn chạy trên thread gọi (backpressure) ===");
        ThreadPoolExecutor callerRuns = boundedPool("worker", new ThreadPoolExecutor.CallerRunsPolicy());
        ConcurrentHashMap<String, AtomicInteger> byThread = new ConcurrentHashMap<>();
        for (int i = 0; i < 10; i++) {
            callerRuns.execute(() -> {
                byThread.computeIfAbsent(Thread.currentThread().getName(), k -> new AtomicInteger()).incrementAndGet();
                sleep(100);
            });
        }
        shutdownGracefully(callerRuns);
        System.out.println("  Số task theo thread: " + new java.util.TreeMap<>(byThread));
        System.out.println("  → có 'main' trong danh sách: " + byThread.containsKey("main") + " (con số cụ thể có thể khác giữa các lần chạy)");

        System.out.println("\n=== 3. CompletableFuture: 3 lời gọi độc lập chạy song song ===");
        ExecutorService io = Executors.newFixedThreadPool(8, r -> new Thread(r, "io")); // demo: số task biết trước
        long start = System.nanoTime();
        Product p0 = findProduct(1); Price pr0 = findPrice(1); Stock st0 = findStock(1);
        long seqMs = (System.nanoTime() - start) / 1_000_000;
        System.out.println("  Tuần tự: " + seqMs + " ms (≈ 300+200+100, có thể khác giữa các lần chạy)");

        start = System.nanoTime();
        CompletableFuture<Product> productF = CompletableFuture.supplyAsync(() -> findProduct(1), io);
        CompletableFuture<Price> priceF = CompletableFuture.supplyAsync(() -> findPrice(1), io);
        CompletableFuture<Stock> stockF = CompletableFuture.supplyAsync(() -> findStock(1), io);
        ProductPage page = CompletableFuture.allOf(productF, priceF, stockF)
                .thenApply(v -> new ProductPage(productF.join(), priceF.join(), stockF.join()))
                .join();
        long parMs = (System.nanoTime() - start) / 1_000_000;
        System.out.println("  Song song: " + parMs + " ms (≈ lời gọi chậm nhất 300, có thể khác giữa các lần chạy)");
        System.out.println("  Kết quả: " + page);
        System.out.println("  Song song nhanh hơn tuần tự: " + (parMs < seqMs));

        System.out.println("\n=== 4. Timeout và giá trị dự phòng (fallback) ===");
        Price slowPrice = CompletableFuture.supplyAsync(() -> { sleep(1_000); return new Price(1, 590_000); }, io)
                .orTimeout(200, TimeUnit.MILLISECONDS)                 // Java 9+: không chờ vô hạn
                .exceptionally(ex -> {
                    System.out.println("  orTimeout → lỗi " + ex.getClass().getSimpleName());
                    return new Price(1, -1);                           // -1 = "chưa có giá"
                })
                .join();
        System.out.println("  Giá dự phòng: " + slowPrice);
        Stock defStock = CompletableFuture.supplyAsync(() -> { sleep(1_000); return new Stock(1, 99); }, io)
                .completeOnTimeout(new Stock(1, 0), 150, TimeUnit.MILLISECONDS)
                .join();
        System.out.println("  completeOnTimeout → tồn kho mặc định: " + defStock);

        System.out.println("\n=== 5. thenCombine, thenCompose, handle, CompletionException ===");
        String label = CompletableFuture.supplyAsync(() -> findProduct(1), io)
                .thenCombine(CompletableFuture.supplyAsync(() -> findPrice(1), io),
                        (prod, pr) -> prod.name() + ": " + pr.amount() + "đ")
                .join();
        System.out.println("  thenCombine: " + label);

        Price composed = CompletableFuture.supplyAsync(() -> new Product(7, "chuột"), io)          // tìm sản phẩm
                .thenCompose(prod -> CompletableFuture.supplyAsync(() -> findPrice(prod.id()), io)) // cần id từ bước trước
                .join();
        System.out.println("  thenCompose: " + composed);

        String handled = CompletableFuture.supplyAsync(() -> {
                    if (true) throw new IllegalStateException("service giá trả 500");
                    return "ok";
                }, io)
                .handle((v, ex) -> ex == null ? v : "lỗi đã xử lý: " + ex.getCause().getMessage())
                .join();
        System.out.println("  handle: " + handled);

        try {
            CompletableFuture.supplyAsync(() -> { throw new IllegalArgumentException("id âm"); }, io).join();
        } catch (CompletionException e) {
            System.out.println("  join() ném " + e.getClass().getSimpleName() + ", cause = " + e.getCause());
        }

        shutdownGracefully(io);
        System.out.println("\n  Pool đã dừng: " + io.isTerminated());
    }
}
