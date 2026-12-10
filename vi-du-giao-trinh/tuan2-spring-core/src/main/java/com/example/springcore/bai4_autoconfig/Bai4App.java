package com.example.springcore.bai4_autoconfig;

import java.util.Map;

import com.example.springcore.autoconfig.GreeterAutoConfiguration.Greeter;

import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.ApplicationContext;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.stereotype.Component;

/**
 * Bài 2.4 – Cấu hình tự động (Spring Boot Auto-configuration)
 *
 * Chạy:
 *   ./chay.sh 4                                   ← dùng Greeter do auto-config tạo
 *   ./chay.sh 4 --greeter.prefix=Hello            ← đổi cấu hình qua property, không sửa code
 *   ./chay.sh 4 --custom-greeter=true             ← tự khai báo Greeter → auto-config lùi lại
 *   ./chay.sh 4 --debug                           ← in "CONDITIONS EVALUATION REPORT":
 *                                                   tìm GreeterAutoConfiguration trong mục Positive matches
 *
 * Quan sát:
 *  1. Bean Greeter có mặt dù package bài này KHÔNG khai báo – nó đến từ auto-config (package autoconfig).
 *  2. Bean nào được tạo phụ thuộc vào classpath: có AspectJ → có, không có PostgreSQL → không.
 *  3. Không có bean DataSource vì project không có spring-boot-starter-jdbc/data-jpa.
 *     Thêm starter đó vào pom.xml là tự có DataSource – đó chính là "phép thuật" của Spring Boot.
 *  4. @SpringBootApplication = @Configuration + @ComponentScan + @EnableAutoConfiguration.
 */
@SpringBootApplication
public class Bai4App {

    public static void main(String[] args) {
        SpringApplication app = new SpringApplication(Bai4App.class);
        app.setDefaultProperties(Map.of("greeter.enabled", "true"));   // bật auto-config của bài này
        app.run(args);
    }

    // Chỉ có hiệu lực khi chạy với --custom-greeter=true
    @Configuration
    @ConditionalOnProperty(name = "custom-greeter", havingValue = "true")
    public static class MyGreeterConfig {
        @Bean
        Greeter myGreeter() {
            return name -> "Chào " + name + " (bean TỰ KHAI BÁO – auto-config đã lùi lại)";
        }
    }

    @Component
    public static class Demo implements CommandLineRunner {
        private final ApplicationContext context;
        private final Greeter greeter;

        public Demo(ApplicationContext context, Greeter greeter) {
            this.context = context;
            this.greeter = greeter;
        }

        @Override
        public void run(String... args) {
            System.out.println("=== 1. Greeter được tiêm vào ===");
            System.out.println("  " + greeter.greet("An"));
            System.out.println("  Số bean Greeter trong context: " + context.getBeanNamesForType(Greeter.class).length
                    + " → " + String.join(", ", context.getBeanNamesForType(Greeter.class)));

            System.out.println("\n=== 2. Điều kiện theo classpath ===");
            System.out.println("  @ConditionalOnClass(AspectJ)           → bean có? " + has("aopDetectedMarker"));
            System.out.println("  @ConditionalOnClass(PostgreSQL)        → bean có? " + has("postgresDetectedMarker"));
            System.out.println("  @ConditionalOnMissingClass(PostgreSQL) → bean có? " + has("noPostgresMarker"));

            System.out.println("\n=== 3. Có DataSource không? ===");
            System.out.println("  bean 'dataSource' có? " + has("dataSource")
                    + "   ← chưa có starter JDBC/JPA nên Spring Boot không tạo");

            System.out.println("\n=== 4. Một vài bean do Spring Boot tự cấu hình ===");
            for (String name : context.getBeanDefinitionNames()) {
                if (name.startsWith("org.springframework.boot.autoconfigure.") && name.contains("AutoConfiguration")) {
                    System.out.println("  " + name.substring(name.lastIndexOf('.') + 1));
                }
            }
        }

        private boolean has(String beanName) {
            return context.containsBean(beanName);
        }
    }
}
