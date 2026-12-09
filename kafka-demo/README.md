# Kafka Demo

Project mẫu độc lập để học Kafka, không liên quan tới `java-tl-coach` (cổng 8081, container `kafka-demo`).

## Chạy
1. Mở Docker Desktop.
2. Chạy `chay.bat` (hoặc: `docker compose up -d` rồi `mvn package` và `java -jar target/kafka-demo-1.0.0.jar`).
3. Mở http://localhost:8081/ để thử, http://localhost:8081/giai-thich.html để xem biểu đồ.
4. Tắt Kafka: `dung.bat`.

## Thử nghiệm gợi ý
- Bấm "Gửi 12 đơn": cùng khách (cùng màu) luôn vào cùng partition.
- Phòng `kho` (3 thread) và `ketoan` (1 thread) đều nhận đủ đơn.
- Đổi `concurrency` trong `OrderConsumers.java` rồi chạy lại để thấy việc chia partition thay đổi.
- Chạy 2 instance app (`--server.port=8082`): group `kho` sẽ chia lại partition (rebalance).

## API
- `POST /api/orders?user=An` gửi 1 đơn
- `POST /api/orders/batch?count=12` gửi nhiều đơn
- `GET /api/events` xem sự kiện
