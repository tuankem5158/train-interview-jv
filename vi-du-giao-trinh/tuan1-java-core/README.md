# Tuần 1 – Java Core (code mẫu)

Mỗi bài là **một file Java độc lập**, không cần Maven hay IDE. Java 11+ chạy thẳng được file `.java` (single-file source launch); máy hiện có Java 17.

## Cách chạy

```bash
cd vi-du-giao-trinh/tuan1-java-core
java B02_OOP.java          # chạy 1 bài
```

Windows (cmd/PowerShell) dùng đúng lệnh trên. Trong VS Code có thể mở file rồi bấm **Run** phía trên hàm `main`.

Mỗi file in ra từng phần có tiêu đề `=== ... ===`. Cách học: đọc comment đầu file, chạy, rồi đối chiếu từng dòng in ra với đoạn code tương ứng. Sau đó tự sửa theo cột "Thử sửa" và chạy lại để thấy kết quả thay đổi.

## Danh sách bài

| File | Bài trong giáo trình | Điều cần quan sát | Thử sửa |
|---|---|---|---|
| `B01_VongDoiObject.java` | Vòng đời object (Object Lifecycle) | Thứ tự [1]→[7] khi `new`; static block chỉ chạy 1 lần; GC thu hồi object hết tham chiếu | Thêm field `static int count` tăng trong constructor, in ra sau 2 lần `new` |
| `B02_OOP.java` | Đóng gói, kế thừa, đa hình, trừu tượng (Encapsulation, Inheritance, Polymorphism, Abstraction) | Cùng lời gọi `s.area()` cho kết quả khác nhau; overloading chọn method theo tham số; abstract class giữ thứ tự bước | Thêm `Square implements Shape`, không sửa vòng lặp mà vẫn in được |
| `B03_EqualsHashCode.java` | equals() và hashCode() | Chỉ có `equals` mà thiếu `hashCode` thì `HashSet` bị trùng; sửa key sau khi add thì object "biến mất" | Xoá `hashCode()` của `User`, chạy lại phần 3 |
| `B04_Immutable.java` | Lớp bất biến (Immutable class) | Field `final` vẫn bị sửa nếu giữ tham chiếu List bên ngoài; `List.copyOf` chặn được | Bỏ `List.copyOf` trong `Order`, chạy lại phần 2 |
| `B05_Composition.java` | Composition vs Inheritance | `BadStack` cho chèn giữa; `CountingSetInherit` đếm 6 thay vì 3 | Giải thích bằng lời vì sao đếm ra 6 |
| `B06_Collections.java` | Chọn List, Set hay Map | Thứ tự duyệt của Hash/LinkedHash/Tree; LinkedList `get(i)` chậm; `removeIf` thay vì xoá trong for-each | Đổi `TreeSet` sang sắp xếp giảm dần bằng `Comparator.reverseOrder()` |
| `B07_HashMap.java` | HashMap bên trong (HashMap Internals) | "Aa" và "BB" cùng bucket; ngưỡng resize; hashCode tệ chậm hơn hàng nghìn lần | Đổi `BadKey.hashCode()` thành `id % 10` và đo lại |
| `B08_Generics.java` | Generics, PECS, type erasure | Raw type lỗi lúc chạy, generics lỗi lúc biên dịch; `? extends` để đọc, `? super` để ghi | Bỏ comment `numbers.add(1)` trong `sum()` để thấy lỗi biên dịch |
| `B09_Lambda.java` | Lambda và Functional Interface | 3 cách viết Comparator; `andThen`, `Predicate.and`, `thenComparing` | Bỏ comment `prefix = "Hi "` để thấy lỗi "effectively final" |
| `B10_Stream.java` | Stream API | Không có thao tác kết thúc thì không chạy gì; `limit` dừng sớm; `groupingBy`, `flatMap` | Viết thêm: tên sản phẩm bán nhiều lần nhất |
| `B11_Optional.java` | Optional | `orElse` luôn gọi hàm bên trong, `orElseGet` thì không | Đổi `findById(1L)` thành `findById(99L)` ở phần 4 |
| `B12_Exception.java` | Exception | try-with-resources đóng ngược thứ tự; lỗi khi đóng nằm trong `getSuppressed()`; giữ `cause` khi bọc lỗi | Bỏ tham số `e` trong `new DataLoadException(..., e)` và xem mất gì |

## Lưu ý

- Mọi class phụ (như `User`, `Shape`) đều viết **bên trong** class chính, để các file trong cùng thư mục không trùng tên class.
- Kết quả đo thời gian (B06, B07) và phần GC (B01) có thể khác nhau giữa các lần chạy. Đó là hành vi bình thường của JVM.
