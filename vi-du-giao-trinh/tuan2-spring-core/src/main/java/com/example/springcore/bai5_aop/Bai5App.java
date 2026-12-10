package com.example.springcore.bai5_aop;

import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;
import java.util.List;

import org.aspectj.lang.ProceedingJoinPoint;
import org.aspectj.lang.annotation.Around;
import org.aspectj.lang.annotation.Aspect;
import org.springframework.aop.support.AopUtils;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.stereotype.Component;
import org.springframework.stereotype.Service;

/**
 * Bài 2.5 – Lập trình hướng khía cạnh và proxy (AOP – Aspect-Oriented Programming)
 *
 * Chạy:  ./chay.sh 5
 *
 * Quan sát:
 *  1. Bean có method gắn @Timed được Spring thay bằng PROXY (tên class chứa $$SpringCGLIB$$).
 *  2. Gọi từ BÊN NGOÀI qua proxy → aspect chạy, in "[AOP] ... mất x ms".
 *  3. Bẫy tự gọi nội bộ (self-invocation): placeOrders() gọi this.save() → đi thẳng vào object thật,
 *     KHÔNG qua proxy → không có dòng [AOP]. @Transactional, @Cacheable, @Async bị bỏ qua y hệt như vậy.
 *  4. Cách sửa: tách save() sang bean khác (OrderSaver) rồi gọi qua bean đó.
 *  5. Method final không bị chặn (CGLIB tạo class con, không ghi đè được method final).
 */
@SpringBootApplication
public class Bai5App {

    public static void main(String[] args) {
        SpringApplication.run(Bai5App.class, args);
    }

    // ---------- Annotation đánh dấu method cần đo thời gian ----------
    @Target(ElementType.METHOD)
    @Retention(RetentionPolicy.RUNTIME)
    public @interface Timed {}

    // ---------- Aspect: code "cắt ngang" (cross-cutting concern), viết 1 lần, áp cho mọi @Timed ----------
    @Aspect
    @Component
    public static class TimingAspect {
        @Around("@annotation(com.example.springcore.bai5_aop.Bai5App.Timed)")
        public Object measure(ProceedingJoinPoint pjp) throws Throwable {
            long start = System.nanoTime();
            try {
                return pjp.proceed();                        // gọi method thật
            } finally {
                long ms = (System.nanoTime() - start) / 1_000_000;
                System.out.println("    [AOP] " + pjp.getSignature().toShortString() + " mất " + ms + " ms");
            }
        }
    }

    // ---------- Service có bẫy self-invocation ----------
    @Service
    public static class OrderService {

        public void placeOrders(List<String> orders) {
            for (String o : orders) {
                this.save(o);                               // 'this' = object thật, không phải proxy
            }
        }

        @Timed
        public void save(String order) {
            sleep(30);
            System.out.println("    đã lưu " + order);
        }

        @Timed
        public final String finalMethod() {                 // final → proxy không ghi đè được
            return "chạy method final";
        }
    }

    // ---------- Cách sửa: tách sang bean khác ----------
    @Service
    public static class OrderSaver {
        @Timed
        public void save(String order) {
            sleep(30);
            System.out.println("    đã lưu " + order);
        }
    }

    @Service
    public static class FixedOrderService {
        private final OrderSaver saver;                     // Spring tiêm vào PROXY của OrderSaver

        public FixedOrderService(OrderSaver saver) { this.saver = saver; }

        public void placeOrders(List<String> orders) {
            orders.forEach(saver::save);                    // gọi qua proxy → aspect chạy
        }
    }

    @Component
    public static class Demo implements CommandLineRunner {
        private final OrderService orderService;
        private final FixedOrderService fixedOrderService;

        public Demo(OrderService orderService, FixedOrderService fixedOrderService) {
            this.orderService = orderService;
            this.fixedOrderService = fixedOrderService;
        }

        @Override
        public void run(String... args) {
            System.out.println("=== 1. Bean được tiêm vào thực chất là proxy ===");
            System.out.println("  class thật  : " + orderService.getClass().getName());
            System.out.println("  là proxy AOP? " + AopUtils.isAopProxy(orderService)
                    + ", loại CGLIB? " + AopUtils.isCglibProxy(orderService));

            System.out.println("\n=== 2. Gọi save() từ bên ngoài → qua proxy ===");
            orderService.save("Đơn-1");

            System.out.println("\n=== 3. placeOrders() gọi this.save() → KHÔNG qua proxy ===");
            orderService.placeOrders(List.of("Đơn-2", "Đơn-3"));
            System.out.println("  ↑ không có dòng [AOP] nào cho Đơn-2, Đơn-3");

            System.out.println("\n=== 4. Đã sửa: gọi qua bean OrderSaver ===");
            fixedOrderService.placeOrders(List.of("Đơn-4", "Đơn-5"));

            System.out.println("\n=== 5. Method final ===");
            System.out.println("  " + orderService.finalMethod() + "   ← không có [AOP] vì final");
        }
    }

    static void sleep(long ms) {
        try {
            Thread.sleep(ms);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }
}
