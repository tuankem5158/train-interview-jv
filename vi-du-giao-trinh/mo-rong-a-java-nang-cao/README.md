# Mở rộng A – Java nâng cao: Concurrency, JVM, Java 21 (code mẫu)

Mỗi bài là **một file Java độc lập**, không cần Maven hay IDE, chạy thẳng bằng single-file source launch. Các bài dùng API của **Java 21** (virtual thread, record pattern, sequenced collections, `ExecutorService` là `AutoCloseable`), nên cần JDK 21 trở lên. Máy hiện có Java 17 làm mặc định và JDK 21 ở `~/.jdks/corretto-21.0.5`.

## Cách chạy

```bash
cd vi-du-giao-trinh/mo-rong-a-java-nang-cao
~/.jdks/corretto-21.0.5/bin/java MA01_RaceCondition.java      # chạy 1 bài bằng JDK 21
# hoặc, nếu java mặc định đã là 21+:
java MA01_RaceCondition.java
```

Windows (cmd/PowerShell): dùng đường dẫn tới `java.exe` của JDK 21, ví dụ `"%USERPROFILE%\.jdks\corretto-21.0.5\bin\java" MA01_RaceCondition.java`. Trong VS Code chọn JDK 21 cho project rồi bấm **Run** phía trên hàm `main`.

Mỗi file in ra từng phần có tiêu đề `=== ... ===`. Cách học: đọc comment đầu file (mục "Quan sát"), chạy, rồi đối chiếu từng dòng in ra với đoạn code tương ứng. Sau đó tự sửa theo cột "Thử sửa" và chạy lại.

## Danh sách bài

| File | Bài trong giáo trình | Điều cần quan sát | Thử sửa |
|---|---|---|---|
| `MA01_RaceCondition.java` | [Thread và Java Memory Model](../../giao-trinh-java-spring.html#mrA-jmm) (race condition, volatile, synchronized, Atomic, CAS) | `count++` không đồng bộ ra số < 400000; `volatile` vẫn sai; `synchronized`/`AtomicInteger` luôn đúng; DCL chỉ tạo 1 object | Bỏ `volatile` ở `Worker.running`, chạy lại phần 2: worker có thể không dừng (in `Worker đã dừng: false`; chương trình chỉ chờ 2 giây rồi đi tiếp) |
| `MA02_Deadlock.java` | [Thread và Java Memory Model](../../giao-trinh-java-spring.html#mrA-jmm) – deadlock; [java.util.concurrent](../../giao-trinh-java-spring.html#mrA-juc) – `tryLock` | Deadlock thật nhưng chương trình vẫn thoát (daemon thread); `ThreadMXBean` chỉ ra ai giữ khóa nào; 2 cách sửa đều ra 950 / 1050 | Bỏ hai dòng `setDaemon(true)` ở phần 1: chương trình in hết nhưng không thoát (bấm Ctrl+C). Trong lúc treo, chạy `jstack <pid>` và tìm dòng "Found one Java-level deadlock" |
| `MA03_ThreadPoolCompletableFuture.java` | [java.util.concurrent](../../giao-trinh-java-spring.html#mrA-juc) – Executors, CompletableFuture | Pool core=2/max=4/queue=4 từ chối đúng task 9, 10; CallerRunsPolicy chạy task trên `main`; song song ≈ 300 ms thay vì 600 ms; `orTimeout` trả fallback | Đổi `ArrayBlockingQueue<>(4)` thành `(100)` ở phần 1: không task nào bị từ chối và poolSize không bao giờ vượt 2 – vì sao? |
| `MA04_ConcurrentTools.java` | [java.util.concurrent](../../giao-trinh-java-spring.html#mrA-juc) – ConcurrentHashMap, LongAdder, Latch, Semaphore, ReadWriteLock | `get` rồi `put` trên ConcurrentHashMap vẫn mất lượt, `merge` thì không; Semaphore(3) giữ tối đa 3 lời gọi đồng thời; reader đọc song song | Đổi `new Semaphore(3)` thành `new Semaphore(1)`: số đồng thời tối đa = 1 và phần 4 mất khoảng 1 giây thay vì ~0,4 giây |
| `MA05_VirtualThread.java` | [Virtual thread (Java 21)](../../giao-trinh-java-spring.html#mrA-vt) | 1.000 task I/O: pool 50 thread ≈ 2.000 ms, virtual thread ≈ 100–300 ms; 10.000 virtual thread vẫn nhẹ; `synchronized` ghim carrier (≈ 400 ms) còn `ReentrantLock` thì không (≈ 100 ms) | Thay `sleep(100)` trong phần 2 bằng vòng lặp tính toán CPU dài: virtual thread không còn nhanh hơn – giải thích |
| `MA06_JvmMemory.java` | [Bộ nhớ JVM và OutOfMemoryError](../../giao-trinh-java-spring.html#mrA-mem) | Heap / Non-heap / memory pool; giữ 40 MB thì heap tăng ~40 MB; `StackOverflowError` bắt được; ThreadLocal quên `remove()` làm lộ user 42 sang request sau | Chạy với `-Xmx64m` và đổi 40 thành 100 ở phần 2 để thấy `OutOfMemoryError: Java heap space` (chỉ thử khi đã đặt -Xmx nhỏ) |
| `MA07_GarbageCollection.java` | [Thu gom rác (Garbage Collection)](../../giao-trinh-java-spring.html#mrA-gc) | 2 GB rác sống ngắn → nhiều Young GC, tổng vài ms; object giữ lâu lên Old Gen; WeakReference bị thu hồi, SoftReference còn | Chạy lại với `-Xlog:gc` rồi với `-XX:+UseZGC -XX:+ZGenerational`, so sánh tên GC và số lần thu gom |
| `MA08_JavaHienDai.java` | [Java hiện đại từ 8 đến 21](../../giao-trinh-java-spring.html#mrA-modern) | `switch` trên sealed interface không cần `default`; record pattern + `when`; cách Java 8 "lọt nhánh" im lặng; `toList()` bất biến; `getFirst`/`reversed` | Thêm `record Refunded(String txId) implements PaymentResult` vào `permits`: `toMessage` báo **lỗi biên dịch** cho tới khi thêm `case` |

## Lưu ý

- Mọi class phụ (record, sealed interface…) đều viết **bên trong** class chính, để các file trong cùng thư mục không trùng tên class.
- Con số thời gian (MA03, MA04, MA05), số lần race/CAS (MA01, MA04) và số liệu bộ nhớ/GC (MA06, MA07) **có thể khác giữa các lần chạy** và giữa các máy. Phần in ra luôn ghi rõ dòng nào là số "có thể khác". Kết luận (đúng/sai, nhanh/chậm, ≤ giới hạn) thì giữ nguyên.
- Không bài nào cố tình gây `OutOfMemoryError` hay treo máy: deadlock dùng daemon thread và `join` có timeout; mọi `await`/`tryAcquire` đều có giới hạn thời gian. Mỗi bài chạy xong trong vài giây.
- MA05 đặt `jdk.virtualThreadScheduler.parallelism=2` ngay đầu `main` để thấy rõ pinning. Từ Java 24 (JEP 491), `synchronized` không còn ghim carrier, phần 4 sẽ cho hai con số gần bằng nhau.
- Chạy bằng Java 17 sẽ báo lỗi biên dịch (ví dụ `Thread.ofVirtual`, record pattern) – đó là dấu hiệu cần chuyển sang JDK 21.
