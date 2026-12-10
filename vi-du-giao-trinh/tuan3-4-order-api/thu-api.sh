#!/usr/bin/env bash
# Chạy thử toàn bộ API theo thứ tự bài học. Cần app đang chạy (./mvnw spring-boot:run) ở cửa sổ khác.
# Chỉ cần bash + curl (không cần jq).
#   ./thu-api.sh                      # mặc định http://localhost:8080
#   BASE=http://localhost:9090 ./thu-api.sh

BASE="${BASE:-http://localhost:8080}"
JSON="Content-Type: application/json"

buoc() { printf '\n\033[1;34m=== %s ===\033[0m\n' "$1"; }

# goi <mô tả status mong đợi> <tham số curl...>: in HTTP status + body
goi() {
  local expect="$1"; shift
  local out status body
  out=$(curl -s -w '\n%{http_code}' "$@")
  status=$(printf '%s' "$out" | tail -n1)
  body=$(printf '%s' "$out" | sed '$d')
  printf 'HTTP %s (mong đợi %s)\n%s\n' "$status" "$expect" "$body"
}

# lấy giá trị "token" trong JSON bằng sed
lay_token() {
  curl -s -X POST "$BASE/api/auth/login" -H "$JSON" -d "$1" | sed -n 's/.*"token":"\([^"]*\)".*/\1/p'
}

buoc "Bài 3.4 – Gọi API khi chưa đăng nhập → 401"
goi 401 "$BASE/api/products"

buoc "Bài 3.4 – Đăng nhập sai mật khẩu → 401"
goi 401 -X POST "$BASE/api/auth/login" -H "$JSON" -d '{"username":"user","password":"sai_mat_khau"}'

buoc "Bài 3.4 – Đăng nhập user/user123 và admin/admin123 → nhận JWT"
USER_TOKEN=$(lay_token '{"username":"user","password":"user123"}')
ADMIN_TOKEN=$(lay_token '{"username":"admin","password":"admin123"}')
if [ -z "$USER_TOKEN" ] || [ -z "$ADMIN_TOKEN" ]; then
  echo "Không lấy được token. App đã chạy chưa? ($BASE)"; exit 1
fi
echo "USER_TOKEN  = ${USER_TOKEN:0:40}..."
echo "ADMIN_TOKEN = ${ADMIN_TOKEN:0:40}..."
echo "(Dán token vào https://jwt.io để thấy payload chỉ là Base64, ai cũng đọc được)"
U="Authorization: Bearer $USER_TOKEN"
A="Authorization: Bearer $ADMIN_TOKEN"

buoc "Bài 3.2 – Danh sách sản phẩm có phân trang, sắp theo giá giảm dần → 200"
goi 200 "$BASE/api/products?page=0&size=3&sort=price,desc" -H "$U"

buoc "Bài 3.2 – Tìm theo tên 'chuột' → 200"
goi 200 "$BASE/api/products?name=chu%E1%BB%99t" -H "$U"

buoc "Bài 3.3 – Sản phẩm không tồn tại → 404 ProblemDetail"
goi 404 "$BASE/api/products/999" -H "$U"

buoc "Bài 3.3 – ADMIN tạo sản phẩm với dữ liệu sai → 400 kèm lỗi từng field"
goi 400 -X POST "$BASE/api/products" -H "$A" -H "$JSON" -d '{"name":"","price":-5,"stock":1}'

buoc "Bài 3.2 – ADMIN tạo sản phẩm hợp lệ → 201"
goi 201 -X POST "$BASE/api/products" -H "$A" -H "$JSON" -d '{"name":"Loa bluetooth","price":650000,"stock":7}'

buoc "Bài 3.4 – USER tạo hoặc xóa sản phẩm → 403"
goi 403 -X POST "$BASE/api/products" -H "$U" -H "$JSON" -d '{"name":"Hack","price":1,"stock":1}'
goi 403 -X DELETE "$BASE/api/products/1" -H "$U"

buoc "Bài 4.x – USER đặt hàng (2 chuột + 1 bàn phím) → 201"
goi 201 -X POST "$BASE/api/orders" -H "$U" -H "$JSON" -d '{"items":[{"productId":2,"quantity":2},{"productId":1,"quantity":1}]}'

buoc "Tồn kho chuột (id=2) TRƯỚC đơn lỗi – ghi nhớ số stock"
goi 200 "$BASE/api/products/2" -H "$U"

buoc "Bài 4.x – Đặt 1 chuột + 5 webcam (chỉ còn 1) → 409, cả đơn bị rollback"
goi 409 -X POST "$BASE/api/orders" -H "$U" -H "$JSON" -d '{"items":[{"productId":2,"quantity":1},{"productId":5,"quantity":5}]}'

buoc "Tồn kho chuột SAU đơn lỗi – phải bằng số TRƯỚC (rollback: dòng chuột không bị trừ)"
goi 200 "$BASE/api/products/2" -H "$U"

buoc "Bài 3.2 – Đơn hàng của tôi → 200"
goi 200 "$BASE/api/orders/me" -H "$U"

buoc "Bài 3.1 – N+1: cách 'naive' (xem cả console của app: nhiều câu select)"
goi 200 "$BASE/api/admin/orders/n-plus-1-demo?mode=naive" -H "$A"

buoc "Bài 3.1 – N+1 đã sửa bằng join fetch → sqlStatements = 1"
goi 200 "$BASE/api/admin/orders/n-plus-1-demo?mode=joinfetch" -H "$A"

buoc "Bài 3.1 – N+1 đã sửa bằng @EntityGraph → sqlStatements = 1"
goi 200 "$BASE/api/admin/orders/n-plus-1-demo?mode=entitygraph" -H "$A"

buoc "Bài 3.4 – USER gọi endpoint admin → 403"
goi 403 "$BASE/api/admin/orders/n-plus-1-demo" -H "$U"

buoc "Bài 3.4 – Token giả → 401"
goi 401 "$BASE/api/orders/me" -H "Authorization: Bearer abc.def.ghi"

printf '\nXong. Chạy lại script sẽ thấy số liệu thay đổi (kho giảm, thêm đơn). Khởi động lại app để về dữ liệu ban đầu.\n'
