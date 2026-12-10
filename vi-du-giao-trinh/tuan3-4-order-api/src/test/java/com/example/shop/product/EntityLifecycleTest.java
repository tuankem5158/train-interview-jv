package com.example.shop.product;

import jakarta.persistence.EntityManager;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.test.context.ActiveProfiles;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * Bài 4.3 – Test tầng dữ liệu (@DataJpaTest) để NHÌN THẤY 4 trạng thái của entity
 * (Entity Lifecycle): Transient → Managed → Detached → Removed.
 *
 * @DataJpaTest chỉ nạp JPA + H2; mỗi test chạy trong một transaction và tự rollback ở cuối.
 * em.contains(x) cho biết x có đang được Persistence Context theo dõi (Managed) hay không.
 * em.flush() đẩy thay đổi xuống DB ngay; em.clear() xóa bộ nhớ đệm để lần đọc sau phải hỏi DB thật.
 *
 * Chạy riêng: ./mvnw test -Dtest=EntityLifecycleTest
 */
@DataJpaTest
@ActiveProfiles("test")
class EntityLifecycleTest {

    @Autowired EntityManager em;

    @Test
    void transientToManaged() {
        Product p = new Product("Bút", 10_000, 5);       // TRANSIENT: vừa new, Hibernate chưa biết
        assertThat(p.getId()).isNull();
        assertThat(em.contains(p)).isFalse();

        em.persist(p);                                   // → MANAGED
        assertThat(p.getId()).isNotNull();               // IDENTITY: INSERT chạy ngay để lấy id
        assertThat(em.contains(p)).isTrue();
    }

    @Test
    void dirtyCheckingUpdatesWithoutSave() {
        Product p = new Product("Vở", 5_000, 10);
        em.persist(p);
        em.flush();

        p.decreaseStock(3);                              // chỉ sửa object trong bộ nhớ, KHÔNG gọi save()
        em.flush();                                      // Hibernate so sánh, thấy stock đổi → UPDATE
        em.clear();                                      // quên hết, buộc đọc lại từ DB

        assertThat(em.find(Product.class, p.getId()).getStock()).isEqualTo(7);
    }

    @Test
    void detachedChangesAreIgnoredUntilMerge() {
        Product p = new Product("Thước", 3_000, 10);
        em.persist(p);
        em.flush();

        em.detach(p);                                    // → DETACHED: không còn được theo dõi
        assertThat(em.contains(p)).isFalse();
        p.update("Thước kẻ", 3_000, 99);                 // sửa object detached
        em.flush();
        em.clear();
        assertThat(em.find(Product.class, p.getId()).getStock())
                .as("thay đổi trên object detached KHÔNG được lưu")
                .isEqualTo(10);

        Product merged = em.merge(p);                    // merge: chép trạng thái vào một bản MANAGED
        assertThat(em.contains(merged)).isTrue();
        assertThat(em.contains(p)).isFalse();            // p vẫn detached; merged mới là bản được theo dõi
        em.flush();
        em.clear();
        assertThat(em.find(Product.class, p.getId()).getStock()).isEqualTo(99);
    }

    @Test
    void removedIsDeletedOnFlush() {
        Product p = new Product("Gôm", 2_000, 1);
        em.persist(p);
        em.flush();
        Long id = p.getId();

        em.remove(p);                                    // → REMOVED: đánh dấu xóa
        assertThat(em.contains(p)).isFalse();
        em.flush();                                      // DELETE chạy ở đây
        em.clear();
        assertThat(em.find(Product.class, id)).isNull();
    }
}
