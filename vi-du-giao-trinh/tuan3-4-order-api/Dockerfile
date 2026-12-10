# Bài 4.5 – Build nhiều giai đoạn (multi-stage build)
# Giai đoạn 1 có JDK + Maven để build; giai đoạn 2 chỉ chứa JRE + file jar → image nhỏ hơn nhiều.

# ---------- Giai đoạn 1: build ----------
FROM eclipse-temurin:17-jdk AS build
WORKDIR /app
# Chép file cấu hình Maven trước: nếu pom.xml không đổi, Docker dùng lại lớp cache đã tải thư viện
COPY mvnw pom.xml ./
COPY .mvn .mvn
RUN chmod +x mvnw && ./mvnw -q dependency:go-offline
COPY src src
RUN ./mvnw -q package -DskipTests

# ---------- Giai đoạn 2: chạy ----------
FROM eclipse-temurin:17-jre
WORKDIR /app
# Không chạy bằng root (an toàn hơn)
RUN useradd --system --uid 1001 appuser
COPY --from=build /app/target/order-api-1.0.0.jar app.jar
USER appuser
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
