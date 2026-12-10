package com.example.springcore.bai3_scope;

import java.util.concurrent.atomic.AtomicInteger;

import org.springframework.beans.factory.ObjectProvider;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.ApplicationContext;
import org.springframework.context.annotation.Scope;
import org.springframework.stereotype.Component;
import org.springframework.stereotype.Service;

/**
 * Bài 2.3 – Phạm vi bean (Bean Scope)
 *
 * Chạy:  ./chay.sh 3
 *
 * Quan sát:
 *  1. singleton (mặc định): getBean 2 lần → cùng 1 object.
 *  2. prototype: mỗi lần getBean → object MỚI (id tăng dần).
 *  3. Bẫy: tiêm prototype vào singleton qua constructor → chỉ tạo 1 lần, dùng mãi object đó.
 *     Cách sửa: ObjectProvider<T>.getObject() mỗi lần cần object mới.
 *  4. Bẫy nguy hiểm hơn: singleton giữ trạng thái (state) theo request trong field.
 *     Hai thread dùng chung 1 object → thread A đọc nhầm dữ liệu của thread B.
 */
@SpringBootApplication
public class Bai3App {

    public static void main(String[] args) {
        SpringApplication.run(Bai3App.class, args);
    }

    private static final AtomicInteger NEXT_ID = new AtomicInteger(1);

    @Component
    public static class SingletonCounter {
        final int id = NEXT_ID.getAndIncrement();
    }

    @Component
    @Scope("prototype")
    public static class ReportTask {
        final int id = NEXT_ID.getAndIncrement();
    }

    // Singleton chứa prototype
    @Service
    public static class ReportService {
        private final ReportTask injectedOnce;                  // chỉ được tiêm 1 lần lúc tạo ReportService
        private final ObjectProvider<ReportTask> taskProvider;  // "nhà máy" lấy object mới khi cần

        public ReportService(ReportTask injectedOnce, ObjectProvider<ReportTask> taskProvider) {
            this.injectedOnce = injectedOnce;
            this.taskProvider = taskProvider;
        }

        int taskIdInjected() { return injectedOnce.id; }
        int taskIdFresh() { return taskProvider.getObject().id; }
    }

    // SAI: singleton giữ dữ liệu của từng request trong field
    @Service
    public static class StatefulGreetingService {
        private String currentUser;                   // dùng chung cho MỌI thread!

        String greet(String user, long workMillis) throws InterruptedException {
            currentUser = user;
            Thread.sleep(workMillis);                 // giả lập xử lý lâu
            return "Xin chào " + currentUser;
        }
    }

    // ĐÚNG: không giữ trạng thái, dữ liệu đi qua tham số
    @Service
    public static class StatelessGreetingService {
        String greet(String user, long workMillis) throws InterruptedException {
            Thread.sleep(workMillis);
            return "Xin chào " + user;
        }
    }

    @Component
    public static class Demo implements CommandLineRunner {
        private final ApplicationContext context;
        private final ReportService reportService;
        private final StatefulGreetingService stateful;
        private final StatelessGreetingService stateless;

        public Demo(ApplicationContext context, ReportService reportService,
                    StatefulGreetingService stateful, StatelessGreetingService stateless) {
            this.context = context;
            this.reportService = reportService;
            this.stateful = stateful;
            this.stateless = stateless;
        }

        @Override
        public void run(String... args) throws Exception {
            System.out.println("=== 1. singleton ===");
            System.out.println("  getBean lần 1 id=" + context.getBean(SingletonCounter.class).id
                    + ", lần 2 id=" + context.getBean(SingletonCounter.class).id + "   ← giống nhau");

            System.out.println("\n=== 2. prototype ===");
            System.out.println("  getBean lần 1 id=" + context.getBean(ReportTask.class).id
                    + ", lần 2 id=" + context.getBean(ReportTask.class).id + "   ← khác nhau");

            System.out.println("\n=== 3. Prototype tiêm vào singleton ===");
            System.out.println("  tiêm qua constructor: " + reportService.taskIdInjected() + ", "
                    + reportService.taskIdInjected() + ", " + reportService.taskIdInjected() + "   ← luôn 1 object");
            System.out.println("  qua ObjectProvider  : " + reportService.taskIdFresh() + ", "
                    + reportService.taskIdFresh() + ", " + reportService.taskIdFresh() + "   ← mỗi lần 1 object mới");

            System.out.println("\n=== 4. Singleton có trạng thái + 2 thread ===");
            runTwoUsers("StatefulGreetingService (SAI) ", (u, ms) -> stateful.greet(u, ms));
            runTwoUsers("StatelessGreetingService (ĐÚNG)", (u, ms) -> stateless.greet(u, ms));
            System.out.println("  Bài học: singleton bean phải stateless – trong Spring web, mỗi request là 1 thread.");
        }

        interface Greeter { String greet(String user, long ms) throws InterruptedException; }

        private void runTwoUsers(String label, Greeter greeter) throws InterruptedException {
            String[] results = new String[2];
            Thread a = new Thread(() -> results[0] = call(greeter, "An", 300));
            Thread b = new Thread(() -> results[1] = call(greeter, "Bình", 50));
            a.start();
            Thread.sleep(100);                        // An đang "xử lý" thì Bình tới
            b.start();
            a.join();
            b.join();
            System.out.println("  " + label + ": thread An nhận \"" + results[0] + "\", thread Bình nhận \"" + results[1] + "\"");
        }

        private String call(Greeter greeter, String user, long ms) {
            try {
                return greeter.greet(user, ms);
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
                return "bị ngắt";
            }
        }
    }
}
