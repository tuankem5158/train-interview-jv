package com.example.springcore.bai2_vongdoi;

import jakarta.annotation.PostConstruct;
import jakarta.annotation.PreDestroy;

import org.springframework.beans.BeansException;
import org.springframework.beans.factory.BeanNameAware;
import org.springframework.beans.factory.DisposableBean;
import org.springframework.beans.factory.InitializingBean;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.config.BeanPostProcessor;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.ApplicationContext;
import org.springframework.context.ApplicationContextAware;
import org.springframework.context.ConfigurableApplicationContext;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.stereotype.Component;

/**
 * Bài 2.2 – Vòng đời bean (Bean Lifecycle)
 *
 * Chạy:  ./chay.sh 2
 *
 * Quan sát: các dòng được đánh số đúng như 9 bước trong giáo trình.
 *   2  constructor (kèm constructor injection)
 *   3  setter injection (populate properties)
 *   4  Aware callbacks (BeanNameAware, ApplicationContextAware)
 *   5  BeanPostProcessor.postProcessBeforeInitialization
 *   6  @PostConstruct → afterPropertiesSet() → initMethod
 *   7  BeanPostProcessor.postProcessAfterInitialization  ← nơi Spring tạo proxy (xem Bài 2.5)
 *   8  bean sẵn sàng, được dùng
 *   9  khi đóng context: @PreDestroy → destroy() → destroyMethod
 * (Bước 1 – đọc BeanDefinition – diễn ra bên trong Spring trước tất cả.)
 */
@SpringBootApplication
public class Bai2App {

    public static void main(String[] args) {
        ConfigurableApplicationContext context = SpringApplication.run(Bai2App.class, args);

        System.out.println("\n[8] Bean sẵn sàng → dùng nó:");
        context.getBean(LifecycleBean.class).doWork();

        System.out.println("\n--- Đóng ApplicationContext (giống khi tắt ứng dụng) ---");
        context.close();
    }

    // Một phụ thuộc nhỏ để thấy constructor injection và setter injection
    @Component
    public static class Helper {
        String help() { return "giúp đỡ"; }
    }

    public static class LifecycleBean implements BeanNameAware, ApplicationContextAware,
            InitializingBean, DisposableBean {

        private final Helper constructorHelper;
        private Helper setterHelper;

        public LifecycleBean(Helper helper) {
            this.constructorHelper = helper;
            System.out.println("[2] Constructor – nhận Helper qua constructor injection: " + (helper != null));
        }

        @Autowired
        public void setSetterHelper(Helper helper) {
            this.setterHelper = helper;
            System.out.println("[3] Setter injection (populate properties)");
        }

        @Override
        public void setBeanName(String name) {
            System.out.println("[4] BeanNameAware – tên bean của tôi là '" + name + "'");
        }

        @Override
        public void setApplicationContext(ApplicationContext ctx) throws BeansException {
            System.out.println("[4] ApplicationContextAware – nhận được ApplicationContext");
        }

        @PostConstruct
        void postConstruct() {
            System.out.println("[6a] @PostConstruct – mọi phụ thuộc đã có: " + (setterHelper != null));
        }

        @Override
        public void afterPropertiesSet() {
            System.out.println("[6b] InitializingBean.afterPropertiesSet()");
        }

        void customInit() {
            System.out.println("[6c] initMethod khai báo trong @Bean(initMethod = \"customInit\")");
        }

        void doWork() {
            System.out.println("    LifecycleBean đang làm việc, nhờ helper: " + constructorHelper.help());
        }

        @PreDestroy
        void preDestroy() {
            System.out.println("[9a] @PreDestroy");
        }

        @Override
        public void destroy() {
            System.out.println("[9b] DisposableBean.destroy()");
        }

        void customDestroy() {
            System.out.println("[9c] destroyMethod khai báo trong @Bean(destroyMethod = \"customDestroy\")");
        }
    }

    @Configuration
    public static class Config {
        @Bean(initMethod = "customInit", destroyMethod = "customDestroy")
        LifecycleBean lifecycleBean(Helper helper) {
            return new LifecycleBean(helper);
        }

        // BeanPostProcessor nên khai báo static để được tạo rất sớm, trước các bean thường
        @Bean
        static BeanPostProcessor loggingPostProcessor() {
            return new BeanPostProcessor() {
                @Override
                public Object postProcessBeforeInitialization(Object bean, String beanName) {
                    if (bean instanceof LifecycleBean) {
                        System.out.println("[5] BeanPostProcessor – BEFORE initialization");
                    }
                    return bean;
                }

                @Override
                public Object postProcessAfterInitialization(Object bean, String beanName) {
                    if (bean instanceof LifecycleBean) {
                        System.out.println("[7] BeanPostProcessor – AFTER initialization"
                                + " (chỗ này có thể trả về một proxy thay cho bean thật)");
                    }
                    return bean;
                }
            };
        }
    }
}
