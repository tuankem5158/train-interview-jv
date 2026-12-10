# Giải thích viết sẵn cho từng bài

Mỗi bài có thể có một file `<MÃ BÀI>.md` ở thư mục này, ví dụ `B01.md`, `T2-3.md`, `MA02.md`, `MB01.md`, `MC04.md`. Tên file **đúng bằng mã bài** trong `chay-bai.sh list` (chữ hoa, giữ dấu gạch ngang của `T2-3`, `T3-1`, `T4-1`).

Phòng lab (`./hoc.sh`) đọc file qua `GET /api/explanation?id=<MÃ>` và hiện ở tab **Giải thích**. Chưa có file thì tab ghi "Chưa có giải thích viết sẵn".

## Định dạng

Markdown đơn giản, viết bằng tiếng Việt, thuật ngữ tiếng Anh để trong ngoặc. Trình hiển thị trong trang chỉ hỗ trợ: tiêu đề `#`–`####`, đoạn văn, danh sách `-` và `1.`, `**đậm**`, `*nghiêng*`, `` `code` ``, khối ```` ```java ```` (có tô màu), bảng `| … |`, trích dẫn `>`, đường kẻ `---`, link `[chữ](https://…)` và link tới mục giáo trình `[chữ](#t1-object)`. Không dùng HTML thô (sẽ bị hiện nguyên văn).

Khung bắt buộc, giữ đúng tên và thứ tự các mục (giống khung trả lời của skill `/chay-bai`):

````markdown
# <MÃ> – <tên bài>

**Chạy:** `vi-du-giao-trinh/chay-bai.sh <MÃ>` · **Lý thuyết:** [<tên mục>](#<anchor>)

## Kết quả mong đợi
```text
<output thật của bài, đã lược log khởi động Spring/Maven>
```
<1 câu: dòng nào có thể khác giữa các lần chạy (thời gian, GC, thread…)>

## Giải thích
- **=== 1. … ===**: <1–3 câu: dòng nào in ra, vì sao, do code nào (tên class/method hoặc số dòng)>
- **=== 2. … ===**: …  (mỗi khối output một gạch đầu dòng)

## Điểm cần nhớ
- <2–3 ý cốt lõi>

## Thử sửa
<1–2 thay đổi nhỏ (lấy từ cột "Thử sửa" trong README của thư mục bài) và dự đoán output đổi thế nào.
Bài sửa được trong trình duyệt (B, MA, MC): người học sửa ngay trong Phòng lab rồi bấm "▶ Chạy code đã sửa".>

## Câu hỏi phỏng vấn
**Q:** <câu hỏi tiếng Anh>
**A:** <câu trả lời mẫu tiếng Anh, 2–3 câu đơn giản>
````

Quy tắc:

- Phần **Kết quả mong đợi** lấy từ lần chạy thật (`chay-bai.sh <MÃ> 2>&1`), không tự bịa. Nếu output khác điều comment "Quan sát" hứa, ghi rõ và giải thích.
- Anchor lấy từ cột "Bài trong giáo trình" của README thư mục bài hoặc từ mục lục (`<nav>`) của `giao-trinh-java-spring.html`; danh sách anchor mà Phòng lab gán cho từng bài xem ở `GET /api/lessons` (trường `anchor`).
- Ngắn gọn: cả file nên đọc xong trong 2–3 phút.

Ví dụ đầy đủ: [B01.md](B01.md).
