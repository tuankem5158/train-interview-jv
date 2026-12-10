package com.example.springcore.autoconfig;

import org.springframework.boot.autoconfigure.AutoConfiguration;
import org.springframework.boot.autoconfigure.condition.ConditionalOnClass;
import org.springframework.boot.autoconfigure.condition.ConditionalOnMissingBean;
import org.springframework.boot.autoconfigure.condition.ConditionalOnMissingClass;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Bean;

/**
 * Bài 2.4 – Một auto-configuration tự viết, hoạt động giống hệt cách Spring Boot cấu hình DataSource, Jackson...
 *
 * Được đăng ký trong file:
 *   src/main/resources/META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports
 * Spring Boot đọc file đó (của mọi thư viện trong classpath) rồi kiểm tra các điều kiện (@Conditional...) bên dưới.
 *
 * Điều kiện:
 *  - @ConditionalOnProperty: chỉ bật khi greeter.enabled=true (Bai4App đặt sẵn; các bài khác không bật → không ảnh hưởng)
 *  - @ConditionalOnMissingBean: nếu bạn đã TỰ khai báo bean Greeter thì auto-config lùi lại (back off)
 *  - @ConditionalOnClass / @ConditionalOnMissingClass: tuỳ thư viện có trong classpath hay không
 */
@AutoConfiguration
@ConditionalOnProperty(prefix = "greeter", name = "enabled", havingValue = "true")
@EnableConfigurationProperties(GreeterAutoConfiguration.GreeterProperties.class)
public class GreeterAutoConfiguration {

    public interface Greeter {
        String greet(String name);
    }

    // Cấu hình đọc từ application.yml / dòng lệnh: greeter.prefix=...
    @ConfigurationProperties(prefix = "greeter")
    public record GreeterProperties(boolean enabled, String prefix) {
        public GreeterProperties {
            if (prefix == null) prefix = "Xin chào";
        }
    }

    @Bean
    @ConditionalOnMissingBean                    // chỉ tạo khi chưa có bean Greeter nào
    public Greeter defaultGreeter(GreeterProperties props) {
        return name -> props.prefix() + ", " + name + " (từ GreeterAutoConfiguration)";
    }

    // Có thư viện AspectJ trong classpath (nhờ spring-boot-starter-aop) → bean này ĐƯỢC tạo
    @Bean
    @ConditionalOnClass(name = "org.aspectj.lang.annotation.Aspect")
    public String aopDetectedMarker() {
        return "Phát hiện AspectJ trong classpath";
    }

    // Không có driver PostgreSQL trong classpath → bean này KHÔNG được tạo
    @Bean
    @ConditionalOnClass(name = "org.postgresql.Driver")
    public Integer postgresDetectedMarker() {
        return 5432;
    }

    @Bean
    @ConditionalOnMissingClass("org.postgresql.Driver")
    public Long noPostgresMarker() {
        return 0L;
    }
}
