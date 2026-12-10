package com.foodfusion.foodfusion.controller;

import com.foodfusion.foodfusion.model.Order;
import com.foodfusion.foodfusion.service.OrderService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/orders")
@CrossOrigin(origins = "*")
public class OrderController {

    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    // ==============================
    // CREATE ORDER
    // ==============================

    @PostMapping
    public ResponseEntity<?> createOrder(
            @RequestBody Order order) {

        try {

            Order createdOrder =
                    orderService.createOrder(order);

            return ResponseEntity
                    .status(HttpStatus.CREATED)
                    .body(createdOrder);

        } catch (RuntimeException e) {

            return ResponseEntity
                    .badRequest()
                    .body(
                            Map.of(
                                    "message",
                                    e.getMessage()
                            )
                    );
        }
    }

    // Server-authoritative checkout quote. Uses the same item validation, restaurant
    // distance grouping, delivery fee, tax, and total logic as order creation, but does
    // not save an order or emit order notifications.
    @PostMapping("/quote")
    public ResponseEntity<?> quoteOrder(@RequestBody Order order) {
        try {
            return ResponseEntity.ok(orderService.previewOrder(order));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    // ==============================
    // GET ALL ORDERS
    // ==============================

    @GetMapping
    public ResponseEntity<List<Order>> getAllOrders() {

        return ResponseEntity.ok(
                orderService.getAllOrders()
        );
    }

    // ==============================
    // GET ORDERS BY STATUS
    // ==============================

    @GetMapping("/status/{status}")
    public ResponseEntity<?> getOrdersByStatus(
            @PathVariable String status) {

        try {

            return ResponseEntity.ok(
                    orderService.getOrdersByStatus(
                            status.toUpperCase()
                    )
            );

        } catch (RuntimeException e) {

            return ResponseEntity
                    .badRequest()
                    .body(
                            Map.of(
                                    "message",
                                    e.getMessage()
                            )
                    );
        }
    }

    // ==============================
    // GET ORDER BY DATABASE ID
    // ==============================

    @GetMapping("/{id}")
    public ResponseEntity<?> getOrderById(
            @PathVariable String id) {

        return orderService
                .getOrderById(id)
                .map(ResponseEntity::ok)
                .orElse(
                        ResponseEntity
                                .notFound()
                                .build()
                );
    }

    // ==============================
    // GET ORDER BY ORDER ID
    // ==============================

    @GetMapping("/order-id/{orderId}")
    public ResponseEntity<?> getOrderByOrderId(
            @PathVariable String orderId) {

        return orderService
                .getOrderByOrderId(orderId)
                .map(ResponseEntity::ok)
                .orElse(
                        ResponseEntity
                                .notFound()
                                .build()
                );
    }

    // ==============================
    // GET USER ORDERS
    // ==============================

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<Order>> getOrdersByUser(
            @PathVariable String userId) {

        return ResponseEntity.ok(
                orderService.getOrdersByUser(
                        userId
                )
        );
    }

    // ==============================
    // UPDATE ORDER STATUS
    // ==============================

    @PutMapping("/{id}/status")
    public ResponseEntity<?> updateOrderStatus(
            @PathVariable String id,
            @RequestBody Map<String, String> request) {

        try {

            String status =
                    request.get("status");

            if (status == null ||
                    status.isBlank()) {

                return ResponseEntity
                        .badRequest()
                        .body(
                                Map.of(
                                        "message",
                                        "Status is required"
                                )
                        );
            }

            Order updatedOrder =
                    orderService.updateOrderStatus(
                            id,
                            status
                    );

            return ResponseEntity.ok(
                    updatedOrder
            );

        } catch (RuntimeException e) {

            return ResponseEntity
                    .badRequest()
                    .body(
                            Map.of(
                                    "message",
                                    e.getMessage()
                            )
                    );
        }
    }

    // ==============================
    // DELETE ORDER
    // ==============================

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteOrder(
            @PathVariable String id) {

        try {

            orderService.deleteOrder(id);

            return ResponseEntity.ok(
                    Map.of(
                            "message",
                            "Order deleted successfully"
                    )
            );

        } catch (RuntimeException e) {

            return ResponseEntity
                    .status(HttpStatus.NOT_FOUND)
                    .body(
                            Map.of(
                                    "message",
                                    e.getMessage()
                            )
                    );
        }
    }
}