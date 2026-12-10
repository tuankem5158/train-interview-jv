# Tuần 2 – Spring Core (code mẫu)

Một project Spring Boot 3.3.5 (Java 17) gồm 6 bài. Mỗi bài có **class `main` riêng** trong package riêng (`bai1_ioc`, `bai2_vongdoi`...). `@SpringBootApplication` chỉ quét (component scan) package của bài đó, nên các bài không ảnh hưởng nhau.

Project không có web: mỗi bài chạy, in kết quả rồi tự thoát.

## Cách chạy

Không cần cài Maven: `mvnw` (Maven Wrapper) tự tải Maven ở lần chạy đầu. Lần đầu cần mạng và mất vài phút để tải thư viện; từ lần sau chạy nhanh.

```bash
cd vi-du-giao-trinh/tuan2-spring-core
./chay.sh 1                 # Linux / macOS / Git Bash
chay.bat 1                  # Windows cmd
```

Truyền thêm tham số cho Spring sau số bài, ví dụ `./chay.sh 6 --spring.profiles.active=prod`.

Lệnh đầy đủ mà script gọi bên trong (để hiểu, không cần gõ):

```bash
./mvnw -q spring-boot:run -Dspring-boot.run.main-class=com.example.springcore.bai1_ioc.Bai1App
```

Trong VS Code (có Extension Pack for Java) có thể mở file `BaiNApp.java` rồi bấm **Run** trên hàm `main`.

## Danh sách bài

| Lệnh | File | Bài (giáo trình) | Điều cần quan sát |
|---|---|---|---|
| `./chay.sh 1` | `bai1_ioc/Bai1App.java` | IoC & Dependency Injection | Không có `new OrderService`; `@Primary` vs `@Qualifier` vs `List<...>`; singleton lấy 2 lần cùng object; test được mà không cần Spring |
| `./chay.sh 2` | `bai2_vongdoi/Bai2App.java` | Vòng đời bean (Bean Lifecycle) | Các dòng `[2]`…`[9]` in đúng thứ tự 9 bước; `[7]` là chỗ tạo proxy; `[9]` chỉ chạy khi đóng context |
| `./chay.sh 3` | `bai3_scope/Bai3App.java` | Bean Scope | singleton cùng id, prototype khác id; prototype tiêm vào singleton bị "đóng băng", sửa bằng `ObjectProvider`; singleton giữ state → thread An nhận nhầm tên Bình |
| `./chay.sh 4` | `bai4_autoconfig/Bai4App.java` + `autoconfig/GreeterAutoConfiguration.java` | Auto-configuration | Bean `Greeter` đến từ auto-config; bean theo classpath (có AspectJ, không có PostgreSQL); không có `dataSource` |
| `./chay.sh 4 --custom-greeter=true` | như trên | `@ConditionalOnMissingBean` | Tự khai báo `Greeter` → auto-config lùi lại, chỉ còn 1 bean `myGreeter` |
| `./chay.sh 4 --greeter.prefix=Hello` | như trên | Cấu hình qua property | Đổi lời chào mà không sửa code |
| `./chay.sh 4 --debug` | như trên | Condition Evaluation Report | Tìm `GreeterAutoConfiguration` trong mục **Positive matches** và `DataSourceAutoConfiguration` trong **Negative matches** |
| `./chay.sh 5` | `bai5_aop/Bai5App.java` | AOP & proxy | Tên class chứa `$$SpringCGLIB$$`; gọi `save()` từ ngoài có dòng `[AOP]`, gọi qua `this.save()` thì không (self-invocation); method `final` không bị chặn |
| `./chay.sh 6` | `bai6_profiles/Bai6App.java` | Configuration & Profiles | Profile mặc định `dev` → `maxUsers = 5`, có `DevSeeder` |
| `./chay.sh 6 --spring.profiles.active=prod` | như trên | Profile prod | `maxUsers = 1000`, `ProdCheck` thay cho `DevSeeder` |
| `./chay.sh 6 --app.max-users=42` | như trên | Thứ tự ưu tiên cấu hình | Tham số dòng lệnh thắng file yml |
| `APP_MAXUSERS=7 ./chay.sh 6` | như trên | Biến môi trường | Biến môi trường thắng file yml (Windows: `set APP_MAXUSERS=7` rồi `chay.bat 6`) |

## Cấu trúc

```text
src/main/java/com/example/springcore/
├── bai1_ioc/Bai1App.java
├── bai2_vongdoi/Bai2App.java
├── bai3_scope/Bai3App.java
├── bai4_autoconfig/Bai4App.java
├── autoconfig/GreeterAutoConfiguration.java   # auto-config tự viết (Bài 2.4)
├── bai5_aop/Bai5App.java
└── bai6_profiles/Bai6App.java
src/main/resources/
├── application.yml          # cấu hình chung + giá trị gốc của Bài 2.6
├── application-dev.yml      # chỉ nạp khi profile dev
├── application-prod.yml     # chỉ nạp khi profile prod
└── META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports   # đăng ký auto-config
```

## Tự sửa để hiểu sâu

- Bài 1: xoá `@Primary` trên `EmailSender` rồi chạy lại. Spring báo lỗi vì có 2 bean cùng kiểu mà không biết chọn bean nào. Đọc thông báo lỗi bằng tiếng Anh.
- Bài 2: đổi `LifecycleBean` sang `@Scope("prototype")` (thêm vào method `@Bean`) và xem bước `[9]` có còn chạy không.
- Bài 3: sửa `StatefulGreetingService` cho đúng mà vẫn giữ tên method.
- Bài 5: chuyển `@Timed` từ `save()` lên `placeOrders()` và giải thích vì sao lần này aspect chạy.
- Bài 6: thêm file `application-test.yml` rồi chạy `./chay.sh 6 --spring.profiles.active=test`.
