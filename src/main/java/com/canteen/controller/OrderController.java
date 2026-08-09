package com.canteen.controller;

import com.canteen.dto.OrderRequest;
import com.canteen.entity.Order;
import com.canteen.service.OrderService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class OrderController {

    private final OrderService orderService;

    // ── Public endpoints ──────────────────────────────────────

    /** Place a new order */
    @PostMapping("/api/orders")
    public ResponseEntity<Order> placeOrder(@Valid @RequestBody OrderRequest request) {
        return ResponseEntity.ok(orderService.placeOrder(request));
    }

    /** Get order by ID */
    @GetMapping("/api/orders/{id}")
    public ResponseEntity<Order> getOrderById(@PathVariable Long id) {
        return ResponseEntity.ok(orderService.getOrderById(id));
    }

    /** Track order by token number */
    @GetMapping("/api/orders/token/{token}")
    public ResponseEntity<Order> trackByToken(@PathVariable String token) {
        return ResponseEntity.ok(orderService.getOrderByToken(token));
    }

    /** Get orders by student mobile */
    @GetMapping("/api/orders/mobile/{mobile}")
    public ResponseEntity<List<Order>> getByMobile(@PathVariable String mobile) {
        return ResponseEntity.ok(orderService.getOrdersByMobile(mobile));
    }

    // ── Admin endpoints ───────────────────────────────────────

    /** Get all orders sorted by newest first (admin) */
    @GetMapping("/api/admin/orders")
    public ResponseEntity<List<Order>> getAllOrders() {
        return ResponseEntity.ok(orderService.getAllOrders());
    }

    /** Update order status (admin) */
    @PatchMapping("/api/admin/orders/{id}/status")
    public ResponseEntity<Order> updateStatus(
            @PathVariable Long id,
            @RequestBody Map<String, String> body) {
        String status = body.get("status");
        return ResponseEntity.ok(orderService.updateOrderStatus(id, status));
    }
}
