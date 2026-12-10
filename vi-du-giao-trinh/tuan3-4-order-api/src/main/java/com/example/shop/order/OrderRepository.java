package com.example.shop.order;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

/**
 * Bài 3.1 – Ba cách đọc danh sách đơn hàng, để so sánh số câu SQL:
 *
 *   1. findAll()                   (có sẵn) – chỉ đọc bảng orders. Chạm vào user/items sau đó → N+1.
 *   2. findAllWithDetails()        – JPQL "join fetch": 1 câu SQL lấy luôn user, items, product.
 *   3. findAllByOrderByIdAsc()     – @EntityGraph: cùng kết quả như (2) nhưng khai báo bằng annotation,
 *                                    không phải viết JPQL.
 *
 * Lưu ý: JPQL viết theo TÊN CLASS và TÊN FIELD (Order, o.user), không phải tên bảng/cột.
 */
public interface OrderRepository extends JpaRepository<Order, Long> {

    @Query("""
           select distinct o from Order o
           join fetch o.user
           join fetch o.items i
           join fetch i.product
           order by o.id
           """)
    List<Order> findAllWithDetails();

    @EntityGraph(attributePaths = {"user", "items", "items.product"})
    List<Order> findAllByOrderByIdAsc();

    /** Đơn của một user, lấy luôn items + product để map sang DTO mà không bị N+1. */
    @Query("""
           select distinct o from Order o
           join fetch o.items i
           join fetch i.product
           where o.user.username = :username
           order by o.id desc
           """)
    List<Order> findMyOrders(@Param("username") String username);
}
