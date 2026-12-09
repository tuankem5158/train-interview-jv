package demo.kafka;

import org.apache.kafka.clients.admin.NewTopic;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.kafka.config.TopicBuilder;

@Configuration
public class KafkaConfig {
    public static final String TOPIC = "orders";

    /** Topic "orders" có 3 partition (3 "ngăn" của hòm thư). */
    @Bean
    public NewTopic ordersTopic() {
        return TopicBuilder.name(TOPIC).partitions(3).replicas(1).build();
    }
}
