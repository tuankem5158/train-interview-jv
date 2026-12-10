-- V2: dữ liệu mẫu – 1.000 khách, 50.000 đơn (SYSTEM_RANGE là hàm sinh dãy số của H2;
-- PostgreSQL tương đương: generate_series)
INSERT INTO customers (name)
SELECT 'Khách ' || X FROM SYSTEM_RANGE(1, 1000);

INSERT INTO orders (customer_id, status, total, created_at)
SELECT MOD(X, 1000) + 1,
       CASE MOD(X, 4) WHEN 0 THEN 'PAID' WHEN 1 THEN 'NEW' WHEN 2 THEN 'SHIPPED' ELSE 'CANCELLED' END,
       MOD(X, 500) * 1.5 + 10,
       DATEADD('MINUTE', -X, TIMESTAMP '2026-01-01 00:00:00')
FROM SYSTEM_RANGE(1, 50000);
