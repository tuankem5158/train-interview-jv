# Demo: javax -> jakarta (Spring Boot 2 -> 3)

Project độc lập, không liên quan tới `java-tl-coach` hay `kafka-demo`.

| Folder | Spring Boot | Gói | Cổng | Kết quả |
|---|---|---|---|---|
| `boot2-javax` | 2.7.18 | `javax.*` | 8082 | Build và chạy OK |
| `boot3-jakarta` | 3.3.5 | `jakarta.*` | 8083 | Build và chạy OK |
| `boot3-broken` | 3.3.5 | `javax.*` (quên đổi) | - | **Build lỗi** |

`boot3-jakarta` được tạo từ `boot2-javax` chỉ bằng cách đổi 3 nhóm gói:
`javax.persistence`, `javax.servlet`, `javax.validation` -> `jakarta.*`.
`javax.crypto` (thuộc JDK) được GIỮ NGUYÊN. Hãy so sánh hai file `Note.java` và `NoteController.java`.

## Chạy thử
Build (từ trong từng folder): `..\..\java-tl-coach\.tools\apache-maven-3.9.9\bin\mvn -q -DskipTests package`
(hoặc dùng `mvn` nếu đã cài). Chạy: `java -jar target/<tên>.jar`.

- http://localhost:8082/packages và http://localhost:8083/packages: xem class nằm ở package nào.
- `curl -X POST localhost:8083/notes -H "Content-Type: application/json" -d "{\"text\":\"hi\"}"`
- Gửi `{"text":""}` sẽ nhận 400 vì `@NotBlank` (validation vẫn hoạt động sau khi đổi).

## Thử gây lỗi
Trong `boot3-broken`, build sẽ báo `package javax.persistence does not exist`.
Muốn tự thử: trong `boot3-jakarta`, đổi một dòng import về `javax.*` rồi build lại.
