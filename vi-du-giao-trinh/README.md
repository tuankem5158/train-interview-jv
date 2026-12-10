# Code mẫu cho giáo trình Java Core & Spring Boot – 4 tuần + phần mở rộng

Thư mục này chứa code chạy được cho từng bài trong [giao-trinh-java-spring.html](../giao-trinh-java-spring.html). Mỗi bài có comment tiếng Việt giải thích (kèm thuật ngữ tiếng Anh) và in kết quả ra màn hình, để bạn **chạy → nhìn kết quả → đọc code → tự sửa → chạy lại**.

| Thư mục | Tuần | Dạng | Cách chạy nhanh |
|---|---|---|---|
| [tuan1-java-core/](tuan1-java-core/README.md) | 1 – Java Core | 12 file Java độc lập | `java B02_OOP.java` |
| [tuan2-spring-core/](tuan2-spring-core/README.md) | 2 – Spring Core | 1 project Spring Boot, 6 bài | `./chay.sh 1` … `./chay.sh 6` |
| [tuan3-4-order-api/](tuan3-4-order-api/README.md) | 3–4 – JPA, REST, Security, Test, Docker | 1 REST API hoàn chỉnh | `./mvnw spring-boot:run`, rồi `./thu-api.sh` |
| [mo-rong-a-java-nang-cao/](mo-rong-a-java-nang-cao/README.md) | Mở rộng A – Concurrency, JVM, Java 21 | 8 file Java độc lập (cần Java 21) | `../chay-bai.sh MA01` |
| [mo-rong-b-spring-data/](mo-rong-b-spring-data/README.md) | Mở rộng B – Transaction, locking, JPA, cache, outbox, Flyway, observability | 1 project Spring Boot + H2, 7 bài | `./chay.sh 1` … `./chay.sh 7` |
| [mo-rong-c-kien-truc/](mo-rong-c-kien-truc/README.md) | Mở rộng C – Design pattern, Saga, resilience, system design | 7 file Java độc lập | `../chay-bai.sh MC01` |

**Chạy bất kỳ bài nào bằng một lệnh** (từ thư mục gốc của repo `train-interview-jv/`): `vi-du-giao-trinh/chay-bai.sh <mã bài>`, ví dụ `B01`, `T2-3`, `T3-1`, `MA02`, `MB01`, `MC04`. Gõ `vi-du-giao-trinh/chay-bai.sh list` để xem toàn bộ mã bài. Giải thích viết sẵn cho từng bài nằm trong [giai-thich/](giai-thich/README.md). Trong Claude Code có thể gõ `/chay-bai B01` để chạy và nghe giải thích.

## Yêu cầu

- **Java 17** trở lên (`java -version`). Bài Mở rộng A (`MA*`) cần **Java 21**; `chay-bai.sh` tự tìm JDK 21 trong `JAVA_HOME`, `~/.jdks/` hoặc `/usr/lib/jvm/`.
- **Không cần cài Maven**: Tuần 2 và Tuần 3–4 có Maven Wrapper (`mvnw` / `mvnw.cmd`), tự tải Maven ở lần chạy đầu. Lần đầu cần mạng và mất vài phút để tải thư viện.
- Docker: chỉ cần cho bài Docker của Tuần 4 (không bắt buộc).

Trên Windows: dùng `chay.bat`, `mvnw.cmd` thay cho `./chay.sh`, `./mvnw`.

## Cách học một bài

1. Đọc phần lý thuyết tương ứng trong file HTML.
2. Mở file code, đọc comment đầu file (mục "Quan sát").
3. Chạy và đối chiếu từng dòng in ra với code.
4. Làm mục "Thử sửa" / "Tự sửa để hiểu sâu" trong README của tuần, chạy lại và giải thích vì sao kết quả thay đổi.
5. Luyện tiếng Anh: giải thích lại bài bằng tiếng Anh trong 1–2 phút, dùng các thuật ngữ trong ngoặc.

## Học trong trình duyệt (Phòng lab)

```bash
./hoc.sh            # ở thư mục gốc của repo (Windows: hoc.bat). Cần Python 3, không cần cài thêm gì.
```

Lệnh này chạy một server nhỏ ở `http://127.0.0.1:8000/` (đổi cổng: `LAB_PORT=8001 ./hoc.sh`) và mở giáo trình trong trình duyệt. Khi đó:

- Dưới mỗi mục có bài ví dụ hiện thẻ **🧪 Bài thực hành** với nút **▶ Chạy**; mục lục có thêm **🧪 Phòng lab** liệt kê mọi bài theo nhóm. Bài mới thêm vào các thư mục `tuan*/`, `mo-rong-*/` tự xuất hiện.
- Bảng lab: trái là code (trình soạn thảo Monaco; mất mạng thì dùng ô chữ thường), phải là output chạy trực tiếp, mã thoát (exit code) và thời gian chạy. "Ẩn log khởi động" lọc bớt log Spring/Maven.
- Bài 1 file (`B*`, `MA*`, `MC*`) sửa được ngay: **▶ Chạy code đã sửa** (Ctrl+Enter) chép code vào thư mục tạm rồi chạy, file gốc không đổi. Bản sửa được lưu trong trình duyệt; **↺ Khôi phục bản gốc** để quay lại. Bài Maven (`T2-*`, `T3-*`, `T4*`, `MB*`) chỉ xem code và chạy bản gốc.
- Tab **Giải thích** hiện file `giai-thich/<MÃ>.md` (định dạng: [giai-thich/README.md](giai-thich/README.md)).
- Không bắt buộc: đặt `ANTHROPIC_API_KEY=... ./hoc.sh` để bật nút **🤖 Giải thích code đã sửa** (Claude giải thích chỗ bạn sửa và output). Model mặc định `claude-opus-5-5`, đổi bằng biến `CLAUDE_MODEL` (ví dụ `claude-haiku-5-5` cho rẻ hơn). Mỗi lần bấm là một lần gọi API có tính phí.

Mở file HTML trực tiếp (không có server) thì thẻ bài vẫn hiện, kèm nhắc chạy `./hoc.sh`.

**An toàn:** server chạy code Java trên máy bạn, nên chỉ nghe ở `127.0.0.1`, từ chối `Host` lạ (chống DNS rebinding) và yêu cầu từ trang khác; mọi lệnh chạy cần token ngẫu nhiên do server chèn vào trang. Chỉ chạy được bài có trong danh sách, không lệnh nào đi qua shell với dữ liệu người dùng; code sửa tối đa 200 KB, tối đa 2 bài chạy cùng lúc, bài 1 file dừng sau 120 giây, bài Maven sau 600 giây. Khóa API chỉ đọc từ biến môi trường, không ghi log và không truyền cho bài Java. Đừng mở cổng này ra mạng ngoài.

## Liên kết giữa các tuần

- `B12_Exception.java` (Tuần 1) tạo `BusinessException` có mã lỗi → Tuần 3 dùng lại để trả HTTP 404/409.
- `B05_Composition.java` (Tuần 1) → Tuần 2 Bài 1: Service "có" phụ thuộc, được tiêm qua constructor.
- Bài 5 Tuần 2 (proxy, self-invocation) → Tuần 3–4: lý do `@Transactional` ở `OrderService` hoạt động.
- `B11_Optional.java` (Tuần 1) → `findById(...).orElseThrow(...)` trong mọi Service của Tuần 3–4.
