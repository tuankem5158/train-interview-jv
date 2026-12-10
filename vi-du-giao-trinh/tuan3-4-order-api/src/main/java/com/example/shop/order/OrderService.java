package com.example.shop.order;

import com.example.shop.common.NotFoundException;
import com.example.shop.order.dto.OrderDtos.CreateOrderRequest;
import com.example.shop.order.dto.OrderDtos.OrderLine;
import com.example.shop.order.dto.OrderDtos.OrderResponse;
import com.example.shop.product.Product;
import com.example.shop.product.ProductRepository;
import com.example.shop.user.User;
import com.example.shop.user.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * Bài 4.x – Logic tạo đơn: nơi kiến thức 4 tuần gặp nhau.
 *
 *   - Optional + exception riêng (Tuần 1):    findById(...).orElseThrow(NotFoundException)
 *   - Proxy @Transactional (Tuần 2):         cả method là MỘT transaction, lỗi ở đâu cũng rollback hết
 *   - Dirty checking (Tuần 3):               product.decreaseStock() tự sinh UPDATE, không cần save(product)
 *
 * Kịch bản rollback: đơn có 2 dòng, dòng 1 đủ hàng (đã trừ kho trong bộ nhớ), dòng 2 thiếu hàng
 * → OutOfStockException (unchecked) → Spring rollback → kho của dòng 1 KHÔNG bị trừ trong DB.
 * Test chứng minh: OrderFlowIntegrationTest.outOfStockRollsBackEverything.
 *
 * Bài tập "tự sửa để hiểu" (đã chạy thử, kết quả đúng như mô tả):
 *   1. Xóa @Transactional ở create() → test createOrder201AndStockDecreases FAIL (kho vẫn 10).
 *      Không có transaction bao ngoài: mỗi lời gọi repository tự mở/đóng transaction riêng, product
 *      vừa đọc ra đã ở trạng thái Detached → dirty checking không chạy → kho không bao giờ bị trừ.
 *   2. "Chữa" bằng cách thêm productRepository.save(product) sau decreaseStock() → bây giờ test
 *      outOfStockRollsBackEverything FAIL (kho còn 7 thay vì 10): dòng 1 đã được lưu ngay,
 *      dòng 2 lỗi nhưng không còn gì để rollback. Đó là lý do cả nghiệp vụ phải nằm trong MỘT transaction.
 */
@Service
public class OrderService {

    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;

    public OrderService(OrderRepository orderRepository, ProductRepository productRepository,
                        UserRepository userRepository) {
        this.orderRepository = orderRepository;
        this.productRepository = productRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public OrderResponse create(String username, CreateOrderRequest req) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new NotFoundException("user", username));
        Order order = new Order(user);

        for (OrderLine line : req.items()) {
            Product product = productRepository.findById(line.productId())
                    .orElseThrow(() -> new NotFoundException("product", line.productId()));
            product.decreaseStock(line.quantity());   // thiếu hàng → OutOfStockException → rollback
            order.addItem(product, line.quantity());
        }
        return OrderResponse.from(orderRepository.save(order));
    }

    @Transactional(readOnly = true)
    public List<OrderResponse> myOrders(String username) {
        return orderRepository.findMyOrders(username).stream()
                .map(OrderResponse::from)
                .toList();
    }
}
