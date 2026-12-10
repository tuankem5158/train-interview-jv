# Mở rộng C – Kiến trúc, System Design (code mẫu)

Mỗi bài là **một file Java độc lập**, không cần Maven, IDE hay thư viện ngoài. Các cơ chế mà ngoài đời bạn dùng thư viện (Resilience4j, Spring Events, Redis rate limiter) được **tự viết lại ở dạng tối giản** để thấy rõ bên trong chúng làm gì. Chạy được với Java 17 trở lên.

## Cách chạy

```bash
cd vi-du-giao-trinh/mo-rong-c-kien-truc
java MC04_CircuitBreaker.java          # chạy 1 bài
```

Windows (cmd/PowerShell) dùng đúng lệnh trên. Trong VS Code có thể mở file rồi bấm **Run** phía trên hàm `main`.

Mỗi file in ra từng phần có tiêu đề `=== ... ===`. Cách học: đọc comment đầu file (mục "Quan sát"), chạy, rồi đối chiếu từng dòng in ra với đoạn code tương ứng. Sau đó tự sửa theo cột "Thử sửa" và chạy lại.

## Danh sách bài

| File | Bài trong giáo trình | Điều cần quan sát | Thử sửa |
|---|---|---|---|
| `MC01_DesignPatterns.java` | [Design pattern trong code Spring thật](../../giao-trinh-java-spring.html#mrC-patterns) (Strategy, Template Method, Decorator, Proxy, Observer) | Registry theo enum thay if/else, trùng strategy lỗi ngay khi khởi tạo; 3 lần hỏi giá chỉ 1 lần gọi HTTP; proxy in BEGIN/COMMIT/ROLLBACK nhưng `audit()` gọi nội bộ không qua proxy | Viết `BankTransferPayment` và thêm vào `List.of(...)`: dòng BANK_TRANSFER chạy được mà không sửa vòng lặp gọi |
| `MC02_Saga.java` | [Monolith, modular monolith, microservices](../../giao-trinh-java-spring.html#mrC-arch) – Saga orchestration | Payment lỗi → bù ngược thứ tự (release stock → cancel order), tồn kho và tiền về đúng; bước bù lỗi tạm thời được thử lại; charge trùng key không trừ 2 lần | Cho `CONFIRM_ORDER` ném lỗi (thêm `if (orderId == 4) throw ...`) và chạy saga 4: bước nào được bù, có hoàn tiền không? |
| `MC03_TimeoutRetry.java` | [Chịu lỗi khi gọi service khác](../../giao-trinh-java-spring.html#mrC-resilience) – Timeout, Retry + backoff + jitter | `orTimeout(300)` trả fallback sau ~300 ms thay vì chờ 2 s; 503 được retry (100 → 200 ms), 400 thì không; bảng jitter rải đều thời điểm retry | Đổi `isTransient` để retry cả lỗi 4xx, chạy phần 3: 4 lần gọi vô ích trước khi vẫn lỗi |
| `MC04_CircuitBreaker.java` | [Chịu lỗi khi gọi service khác](../../giao-trinh-java-spring.html#mrC-resilience) – Circuit breaker | Chuyển trạng thái CLOSED → OPEN → HALF_OPEN → OPEN → HALF_OPEN → CLOSED; trong OPEN gateway bị gọi 0 lần; 16 request chỉ 10 lần gọi thật | Đổi ngưỡng `0.5` thành `0.75` trong `new CircuitBreaker(...)`: breaker mở muộn hơn (ở req 6 thay vì req 5) – service đang hỏng bị gọi thêm mấy lần? |
| `MC05_IdempotencyKey.java` | [Chịu lỗi khi gọi service khác](../../giao-trinh-java-spring.html#mrC-resilience) – Idempotency key | Không key: trừ tiền 2 lần; có key: replay đúng response cũ; cùng key khác nội dung → 422; 10 request trùng cùng lúc → luôn đúng 1 lần trừ tiền | Thay `keys.putIfAbsent(...)` bằng `get` rồi `put` (check-then-act) ở phần 4 và chạy vài lần: số lần trừ tiền có lúc > 1 |
| `MC06_RateLimiter.java` | [Chịu lỗi khi gọi service khác](../../giao-trinh-java-spring.html#mrC-resilience) – Rate limiter (token bucket) | Burst 5 qua, 3 bị 429 kèm `Retry-After: 500 ms`; sau 1 s có thêm đúng 2 token; mỗi key một bucket; fixed window cho lọt 10 request quanh ranh giới, token bucket chỉ 5 | Đổi capacity của bucket phần 1 thành `1`: hết burst, request 2 trở đi bị 429 ngay ở t=0 |
| `MC07_LoyaltyPoint.java` | [Phỏng vấn system design](../../giao-trinh-java-spring.html#mrC-design) – ví dụ hệ thống tích điểm | Consumer ngây thơ cộng trùng (290 / 600 điểm); consumer idempotent với `UNIQUE(source_type, source_id)` ra đúng 120 / 300; redeem trùng key không trừ 2 lần; không đủ điểm → 409; đối soát KHỚP | Đổi thứ tự trong `delivered` để `evt-4` (refund) đứng trước `evt-2`: refund bị hoãn ("retry sau") – thiết kế retry topic thế nào? |

## Lưu ý

- Mọi class phụ đều viết **bên trong** class chính, để các file trong cùng thư mục không trùng tên class.
- MC04, MC06 dùng **đồng hồ giả lập** (fake clock) và MC03 dùng `Random` có seed cố định, nên output giống nhau mọi lần chạy. Chỉ các số đo thời gian thật (MC03 phần 1) và phân bố status 201/409 ở MC05 phần 4 **có thể khác giữa các lần chạy**.
- Code ở đây để hiểu cơ chế. Trong dự án Spring thật: Resilience4j cho timeout/retry/circuit breaker/rate limiter, bảng DB có ràng buộc `UNIQUE` cho idempotency key và ledger, outbox + Kafka cho event giữa các service.
- Mục [Kiểm thử](../../giao-trinh-java-spring.html#mrC-testing), [CI/CD](../../giao-trinh-java-spring.html#mrC-cicd) và [Kỹ năng Team Lead](../../giao-trinh-java-spring.html#mrC-lead) không có file chạy riêng: phần kiểm thử thực hành ở project [tuan3-4-order-api](../tuan3-4-order-api/README.md) (`./mvnw test`).
