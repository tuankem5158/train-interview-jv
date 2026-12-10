package com.example.shop.order;

import com.example.shop.order.NPlusOneDemoService.DemoResult;
import com.example.shop.order.NPlusOneDemoService.Mode;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * Bài 3.1 – Endpoint quan sát lỗi N+1 (chỉ ADMIN, xem SecurityConfig: /api/admin/**).
 *
 *   GET /api/admin/orders/n-plus-1-demo?mode=naive        → sqlStatements lớn
 *   GET /api/admin/orders/n-plus-1-demo?mode=joinfetch    → sqlStatements = 1
 *   GET /api/admin/orders/n-plus-1-demo?mode=entitygraph  → sqlStatements = 1
 *
 * Gọi bằng token của user thường → 403 (thử ở bước cuối của thu-api.sh).
 */
@RestController
@RequestMapping("/api/admin/orders")
public class AdminOrderController {

    private final NPlusOneDemoService demoService;

    public AdminOrderController(NPlusOneDemoService demoService) {
        this.demoService = demoService;
    }

    @GetMapping("/n-plus-1-demo")
    public DemoResult nPlusOneDemo(@RequestParam(defaultValue = "naive") String mode) {
        return demoService.run(Mode.valueOf(mode.toUpperCase()));
    }
}
