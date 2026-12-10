---
name: chay-bai
description: Chạy một bài ví dụ của giáo trình Java/Spring theo mã bài (B01–B12, T2-1…T2-6, T3-1, T4-1…, MA01…, MB01…, MC01…), hiện kết quả và giải thích ngắn để hiểu bài. Dùng khi người dùng gõ "/chay-bai B01", "run B01", "chạy bài B03", "chạy MA02", "chạy bài vòng đời object", "list bài", hoặc hỏi một bài ví dụ in ra gì và vì sao.
argument-hint: <mã bài, ví dụ B01 | T2-3 | MA02 | list>
---

# Chạy bài ví dụ và giải thích

Code mẫu nằm trong `vi-du-giao-trinh/` (cạnh `giao-trinh-java-spring.html`). Mọi bài đều chạy qua một script chung:

```bash
vi-du-giao-trinh/chay-bai.sh <MÃ BÀI> [tham số thêm]
vi-du-giao-trinh/chay-bai.sh list        # liệt kê toàn bộ bài và tiêu đề
```

| Mã | Phần | Chạy bằng |
|---|---|---|
| `B01`–`B12` | Tuần 1 – Java Core | `java tuan1-java-core/Bxx_*.java` (Java 17+) |
| `T2-1`–`T2-6` | Tuần 2 – Spring Core | `tuan2-spring-core/chay.sh n` (Maven Wrapper) |
| `T3-1`, `T3-2`, `T4-1`–`T4-3`, `T4` | Tuần 3–4 – Order API | `./mvnw test -Dtest=...` trong `tuan3-4-order-api/` |
| `MA01`… | Mở rộng A – Concurrency, JVM, Java 21 | `java mo-rong-a-java-nang-cao/MAxx_*.java` (cần Java 21, script tự tìm trong `~/.jdks`) |
| `MB01`… | Mở rộng B – Spring & dữ liệu | `mo-rong-b-spring-data/chay.sh n` |
| `MC01`… | Mở rộng C – Kiến trúc | `java mo-rong-c-kien-truc/MCxx_*.java` |

## Các bước

1. **Xác định mã bài** từ `$ARGUMENTS`. Không phân biệt hoa thường (`b1` → `B01`, `ma2` → `MA02`). Nếu người dùng nêu tên chủ đề thay vì mã (ví dụ "bài deadlock"), chạy `chay-bai.sh list` rồi chọn bài khớp. Nếu không có tham số hoặc là `list`, chỉ chạy `list` và trình bày danh sách theo nhóm.

2. **Chạy** từ thư mục gốc của repo (`train-interview-jv/`):
   ```bash
   vi-du-giao-trinh/chay-bai.sh <MÃ> 2>&1
   ```
   - Bài `T2-*`, `T3-*`, `T4*`, `MB*` dùng Maven Wrapper: lần đầu có thể mất vài phút để tải thư viện, đặt timeout dài (tới 600000 ms). Log Spring/Maven dài thì chỉ giữ phần bài in ra (các khối `=== ... ===`, kết quả test), bỏ log khởi động.
   - Nếu script báo thiếu Java 21 hoặc lỗi build, báo đúng lỗi cho người dùng, không tự sửa code bài.

3. **Đọc code bài và giải thích viết sẵn**:
   - Nếu có `vi-du-giao-trinh/giai-thich/<MÃ>.md`, đọc nó trước: đó là giải thích đã kiểm chứng (kết quả mong đợi, điểm cần nhớ, thử sửa, câu hỏi phỏng vấn, anchor lý thuyết). Dùng làm nền, nhưng **so với output vừa chạy**: dòng nào khác (ngoài các dòng được đánh dấu là thay đổi giữa các lần chạy) thì nói rõ.
   - Mở file được in ở dòng `>>> File:` (hoặc main class / test tương ứng). Đọc comment đầu file, nhất là mục **"Quan sát"**, và các đoạn code sinh ra từng khối output.

4. **Trả lời theo khung sau** (tiếng Việt, thuật ngữ tiếng Anh trong ngoặc, ngắn gọn):

   ```
   ## <MÃ> – <tên bài>
   **Chạy:** `<lệnh>`

   ### Kết quả
   <output của bài, giữ nguyên, đã lược log thừa>

   ### Giải thích
   - **=== 1. ... ===**: <1–3 câu: dòng nào in ra, vì sao, liên quan code nào (file:dòng)>
   - ... (mỗi khối output một gạch đầu dòng)

   ### Điểm cần nhớ
   <2–3 ý cốt lõi của bài>

   ### Thử sửa
   <1 thay đổi nhỏ nên thử, lấy từ cột "Thử sửa" trong README của thư mục bài, và dự đoán kết quả sẽ đổi ra sao>

   ### Câu hỏi phỏng vấn
   **Q:** <1 câu hỏi tiếng Anh liên quan> 
   **A:** <câu trả lời mẫu tiếng Anh, 2–3 câu đơn giản>

   📖 Lý thuyết: giao-trinh-java-spring.html#<anchor>
   ```
   - Anchor lấy từ README của thư mục bài (cột "Bài trong giáo trình") hoặc từ `<nav>` trong `giao-trinh-java-spring.html` (ví dụ `#t1-object`, `#t2-aop`, `#mrA-juc`, `#mrB-tx`, `#mrC-resilience`).
   - Kết quả có số đo thời gian hoặc GC thì nói rõ con số có thể khác giữa các lần chạy.
   - Nếu output khác điều mục "Quan sát" hứa, nói thẳng điều đó và giải thích khả năng vì sao, không che đi.

5. Nếu người dùng muốn thử sửa ngay: sửa file bài theo gợi ý, chạy lại, so sánh output trước/sau rồi hỏi họ có muốn hoàn tác không.

## Ghi chú

- Cờ JVM cho bài một file (`B*`, `MA*`, `MC*`) truyền qua `JAVA_OPTS`, ví dụ `JAVA_OPTS="-Xlog:gc" vi-du-giao-trinh/chay-bai.sh MA07`. Tham số sau mã bài là tham số của chương trình, không phải của JVM.
- Muốn chạy, sửa code và đọc giải thích trong trình duyệt: `./hoc.sh` (Phòng lab, xem `vi-du-giao-trinh/README.md`).

## Thêm bài mới

Script tự nhận bài mới nếu đặt đúng tên: `MAxx_*.java` trong `mo-rong-a-java-nang-cao/`, `MCxx_*.java` trong `mo-rong-c-kien-truc/`, `BaiNApp.java` trong `mo-rong-b-spring-data` (kèm một dòng trong `chay.sh` của project đó). Mỗi file cần comment đầu có dòng `Bài …`, `Chạy:` và mục `Quan sát:`. Sau khi thêm bài, viết `vi-du-giao-trinh/giai-thich/<MÃ>.md` theo định dạng trong `vi-du-giao-trinh/giai-thich/README.md`, dựa trên output chạy thật.
