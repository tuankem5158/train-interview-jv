-- V1: tạo bảng. Flyway chạy file này 1 lần, ghi vào flyway_schema_history kèm checksum.
-- KHÔNG BAO GIỜ sửa file đã chạy (checksum lệch → app không khởi động). Muốn đổi schema: tạo file V mới.
CREATE TABLE customers (
    id   BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL
);

-- Ví dụ cố ý KHÔNG khai báo FOREIGN KEY: H2 (và MySQL) tự tạo index cho cột FK, sẽ làm lẫn kết quả EXPLAIN.
-- Lưu ý: PostgreSQL KHÔNG tự tạo index cho cột FK – phải tự CREATE INDEX.
CREATE TABLE orders (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    customer_id BIGINT        NOT NULL,
    status      VARCHAR(20)   NOT NULL,
    total       NUMERIC(12,2) NOT NULL,
    version     BIGINT        NOT NULL DEFAULT 0,
    created_at  TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP
);
