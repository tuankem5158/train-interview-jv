package com.example.springcore.bai6_profiles;

import java.util.Arrays;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;
import org.springframework.context.annotation.Profile;
import org.springframework.core.env.Environment;
import org.springframework.stereotype.Component;

/**
 * Bài 2.6 – Cấu hình và môi trường (Configuration & Profiles)
 *
 * Chạy (mỗi lệnh cho kết quả khác nhau, KHÔNG sửa code):
 *   ./chay.sh 6                                      ← profile mặc định dev → đọc application-dev.yml
 *   ./chay.sh 6 --spring.profiles.active=prod        ← đọc application-prod.yml, bean ProdCheck thay cho DevSeeder
 *   ./chay.sh 6 --app.max-users=42                   ← tham số dòng lệnh thắng mọi file yml
 *   APP_MAXUSERS=7 ./chay.sh 6                       ← biến môi trường (Windows: set APP_MAXUSERS=7 rồi chay.bat 6)
 *
 * Thứ tự ưu tiên (cao → thấp): dòng lệnh → biến môi trường → application-<profile>.yml → application.yml
 *
 * Quan sát:
 *  1. @ConfigurationProperties gom cấu hình vào 1 record có kiểu rõ ràng (type-safe), tốt hơn nhiều @Value rời rạc.
 *  2. Bean gắn @Profile("dev") / @Profile("prod") chỉ tồn tại trong môi trường tương ứng.
 *  3. Secret (mật khẩu, khoá JWT) nên đến từ biến môi trường, không ghi cứng trong file yml.
 */
@SpringBootApplication
@ConfigurationPropertiesScan        // tìm các record/class có @ConfigurationProperties trong package này
public class Bai6App {

    public static void main(String[] args) {
        SpringApplication app = new SpringApplication(Bai6App.class);
        // Không ai chỉ định profile → dùng "dev"
        app.setDefaultProperties(Map.of("spring.profiles.default", "dev"));
        app.run(args);
    }

    // app.max-users trong yml ↔ maxUsers trong Java (relaxed binding: max-users, maxUsers, MAXUSERS đều được)
    @ConfigurationProperties(prefix = "app")
    public record AppProperties(String name, String envLabel, int maxUsers, List<String> features) {}

    public interface EnvironmentHook {
        String describe();
    }

    @Component
    @Profile("dev")
    public static class DevSeeder implements EnvironmentHook {
        public String describe() { return "DevSeeder: nạp dữ liệu giả để lập trình viên thử (chỉ có ở dev)"; }
    }

    @Component
    @Profile("prod")
    public static class ProdCheck implements EnvironmentHook {
        public String describe() { return "ProdCheck: kiểm tra cấu hình bắt buộc trước khi phục vụ khách (chỉ có ở prod)"; }
    }

    @Component
    public static class Demo implements CommandLineRunner {
        private final AppProperties props;
        private final Environment env;
        private final List<EnvironmentHook> hooks;
        private final String appName;

        public Demo(AppProperties props, Environment env, List<EnvironmentHook> hooks,
                    @Value("${app.name}") String appName) {          // @Value: lấy lẻ 1 giá trị
            this.props = props;
            this.env = env;
            this.hooks = hooks;
            this.appName = appName;
        }

        @Override
        public void run(String... args) {
            System.out.println("=== 1. Profile đang bật ===");
            System.out.println("  active  = " + Arrays.toString(env.getActiveProfiles()));
            System.out.println("  default = " + Arrays.toString(env.getDefaultProfiles()));

            System.out.println("\n=== 2. Giá trị cấu hình (AppProperties) ===");
            System.out.println("  name      = " + props.name() + "   (cũng đọc được bằng @Value: " + appName + ")");
            System.out.println("  envLabel  = " + props.envLabel());
            System.out.println("  maxUsers  = " + props.maxUsers());
            System.out.println("  features  = " + props.features());

            System.out.println("\n=== 3. Bean theo profile ===");
            hooks.forEach(h -> System.out.println("  " + h.describe()));

            System.out.println("\nThử lại với: --spring.profiles.active=prod | --app.max-users=42 | APP_MAXUSERS=7");
        }
    }
}
