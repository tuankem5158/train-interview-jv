-- V3: index ghép cho truy vấn "đơn của 1 khách theo trạng thái, mới nhất trước".
-- Cột lọc bằng (=) trước, cột sắp xếp sau. Bài 6 cố ý chạy V3 SAU khi đã EXPLAIN (spring.flyway.target=2).
-- PostgreSQL bảng lớn: CREATE INDEX CONCURRENTLY ... (và cho script chạy ngoài transaction).
CREATE INDEX idx_orders_cust_status_created ON orders (customer_id, status, created_at DESC);
