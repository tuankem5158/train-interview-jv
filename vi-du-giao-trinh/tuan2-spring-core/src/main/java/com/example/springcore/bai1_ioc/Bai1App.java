package com.example.springcore.bai1_ioc;

import java.time.Clock;
import java.time.ZoneId;
import java.util.Arrays;
import java.util.List;

import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.ApplicationContext;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Primary;
import org.springframework.stereotype.Component;
import org.springframework.stereotype.Service;

/**
 * Bài 2.1 – Đảo ngược điều khiển và tiêm phụ thuộc (IoC & Dependency Injection)
 *
 * Chạy:  ./chay.sh 1      (Windows: chay.bat 1)
 *
 * Quan sát:
 *  1. Không có dòng "new OrderService(...)" nào: Spring (IoC container) tự tạo và nối các object.
 *  2. Constructor injection: OrderService nhận phụ thuộc qua constructor, field là final.
 *  3. Hai bean cùng kiểu NotificationSender: @Primary chọn mặc định, @Qualifier chỉ định rõ,
 *     List<NotificationSender> nhận tất cả.
 *  4. @Bean trong @Configuration: tạo bean cho class KHÔNG do mình viết (java.time.Clock).
 *  5. Bean mặc định là singleton: lấy 2 lần được cùng 1 object.
 *  6. Vì dùng constructor injection, test được OrderService mà KHÔNG cần Spring.
 *
 * @SpringBootApplication đặt ở package bai1_ioc → chỉ quét (component scan) package này.
 */
@SpringBootApplication
public class Bai1App {

    public static void main(String[] args) {
        SpringApplication.run(Bai1App.class, args);
    }

    // ---------- Phụ thuộc: một interface, hai cách cài đặt ----------
    public interface NotificationSender {
        String send(String to, String message);
    }

    @Component
    @Primary                                   // khi chỉ xin "NotificationSender" → Spring đưa bean này
    public static class EmailSender implements NotificationSender {
        public String send(String to, String message) { return "Email → " + to + ": " + message; }
    }

    @Component
    @Qualifier("sms")                          // muốn bean này thì phải xin rõ bằng @Qualifier("sms")
    public static class SmsSender implements NotificationSender {
        public String send(String to, String message) { return "SMS → " + to + ": " + message; }
    }

    // ---------- @Bean cho class của thư viện ----------
    @Configuration
    public static class AppConfig {
        @Bean
        Clock clock() {
            return Clock.system(ZoneId.of("Asia/Ho_Chi_Minh"));
        }
    }

    // ---------- Service dùng DI qua constructor ----------
    @Service
    public static class OrderService {
        private final NotificationSender defaultSender;
        private final NotificationSender smsSender;
        private final List<NotificationSender> allSenders;
        private final Clock clock;

        // Chỉ có 1 constructor → không cần @Autowired. Spring tìm bean phù hợp cho từng tham số.
        public OrderService(NotificationSender defaultSender,
                            @Qualifier("sms") NotificationSender smsSender,
                            List<NotificationSender> allSenders,
                            Clock clock) {
            this.defaultSender = defaultSender;
            this.smsSender = smsSender;
            this.allSenders = allSenders;
            this.clock = clock;
        }

        public void placeOrder(String customer) {
            System.out.println("  Đặt hàng cho " + customer + " lúc " + clock.instant());
            System.out.println("  mặc định (@Primary)  : " + defaultSender.send(customer, "đơn đã tạo"));
            System.out.println("  chỉ định (@Qualifier): " + smsSender.send(customer, "đơn đã tạo"));
            System.out.println("  tất cả (List)        : " + allSenders.size() + " sender → "
                    + allSenders.stream().map(s -> s.getClass().getSimpleName()).toList());
        }
    }

    // ---------- Runner: chạy sau khi context khởi động xong ----------
    @Component
    public static class Demo implements CommandLineRunner {
        private final OrderService orderService;
        private final ApplicationContext context;

        public Demo(OrderService orderService, ApplicationContext context) {
            this.orderService = orderService;
            this.context = context;
        }

        @Override
        public void run(String... args) {
            System.out.println("=== 1. Các bean do Spring tạo trong package bài này ===");
            Arrays.stream(context.getBeanDefinitionNames())
                    .filter(name -> context.getType(name) != null
                            && context.getType(name).getName().startsWith("com.example.springcore.bai1"))
                    .forEach(name -> System.out.println("  " + name + " → " + context.getType(name).getSimpleName()));
            System.out.println("  + bean 'clock' từ @Bean: " + context.getBean(Clock.class).getZone());

            System.out.println("\n=== 2–4. Gọi OrderService (phụ thuộc đã được tiêm sẵn) ===");
            orderService.placeOrder("An");

            System.out.println("\n=== 5. Singleton: lấy bean 2 lần ===");
            OrderService a = context.getBean(OrderService.class);
            OrderService b = context.getBean(OrderService.class);
            System.out.println("  cùng 1 object? " + (a == b) + ", và chính là object đã tiêm vào Demo? " + (a == orderService));

            System.out.println("\n=== 6. Test không cần Spring nhờ constructor injection ===");
            NotificationSender fake = (to, msg) -> "FAKE → " + to;     // lambda thay cho mock
            OrderService manual = new OrderService(fake, fake, List.of(fake), Clock.systemUTC());
            manual.placeOrder("Test");
        }
    }
}
