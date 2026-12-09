# Java TL Coach (Spring Boot + Vue 3)

Ứng dụng luyện phỏng vấn Java Team Lead 30 ngày. Có đăng nhập; tiến độ lưu riêng theo từng tài khoản.

## Chạy
Bấm đúp `chay.bat` (cần Java 17). Lần đầu cần mạng để tải thư viện. Trình duyệt mở tại http://localhost:8080/.
Dùng Chrome hoặc Edge. Dữ liệu nằm trong thư mục `data/` (H2); sao lưu bằng cách chép thư mục này khi server đã tắt.

## Cấu trúc
- `src/main/java/com/tlcoach/auth`: đăng ký, đăng nhập (BCrypt, token lưu dạng băm SHA-256, khóa 5 phút sau 5 lần sai).
- `src/main/java/com/tlcoach/state`: GET/PUT `/api/state`, mỗi người một bản JSON, lấy user từ token.
- `src/main/java/com/tlcoach/recording`: lưu bản ghi âm theo người dùng (file trong `data/recordings/<userId>/`, thông tin trong DB).
- `src/main/resources/static`: giao diện Vue 3 (không cần build). Icon sinh bằng `tools/gen-icons.py`.
- `src/main/resources/application.yml`: cổng 8080, chỉ nghe ở 127.0.0.1.

## API
| Phương thức | Đường dẫn | Mô tả |
|---|---|---|
| POST | /api/auth/register, /api/auth/login | `{username, password}` → `{token, username}` |
| POST | /api/auth/logout | Hủy token hiện tại |
| GET | /api/me | Thông tin người dùng |
| GET / PUT | /api/state | Đọc / ghi toàn bộ tiến độ (JSON) |
| GET / POST | /api/recordings | Danh sách / tải lên bản ghi âm (body là file âm thanh, query `label`, `secs`) |
| GET / DELETE | /api/recordings/{id}/audio, /api/recordings/{id} | Nghe / xóa một bản ghi (chỉ của chính mình) |

Các API trừ đăng ký, đăng nhập cần header `Authorization: Bearer <token>`.

## Nội dung học (frontend)
- `static/data.js`, `answers.js`, `questions-extra.js`: câu hỏi (137), đáp án mẫu cho từng câu, 25 câu Team Lead, câu kỹ thuật bổ sung, 14 câu hỏi ngược, truyện STAR mẫu.
- Trang: Câu hỏi & đáp án, Hồ sơ của tôi (tự giới thiệu + 10 truyện STAR của riêng bạn), Bản ghi âm.
- Ngữ pháp: các thì hay dùng, mẫu câu giới thiệu theo thì, giới từ, tính từ (có bài tập chọn đáp án). Đáp án mẫu có bản rút gọn và nghĩa tiếng Việt.
- Ngày nghỉ: ghi lý do ở trang Lộ trình, mỗi ngày nghỉ làm lộ trình lùi 1 ngày.
- Giới hạn ghi âm (trong `application.yml`): 10 MB/bản, 1 GB và 1000 bản mỗi người.

## Tài khoản, sao lưu, kiểm thử
- Đổi mật khẩu và tải bản sao lưu zip (tiến độ + bản ghi âm) ở trang Tiến độ. API: `POST /api/auth/password`, `GET /api/backup`.
- Chạy kiểm thử tự động: `.toolspache-maven-3.9.9in\mvn.cmd test` (6 bài kiểm thử API, dùng H2 trong bộ nhớ, không đụng tới thư mục `data/`).
- Thư mục `luyen-tap/` (bản chạy độc lập cũ) đã được xóa.
