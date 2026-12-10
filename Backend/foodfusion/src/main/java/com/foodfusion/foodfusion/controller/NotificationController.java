package com.foodfusion.foodfusion.controller;

import com.foodfusion.foodfusion.model.Notification;
import com.foodfusion.foodfusion.service.DeliveryPartnerService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/notifications")
@CrossOrigin(origins = "*")
public class NotificationController {
    private final DeliveryPartnerService service;

    public NotificationController(DeliveryPartnerService service) {
        this.service = service;
    }

    @GetMapping("/admin")
    public ResponseEntity<List<Notification>> getAdminNotifications() {
        return ResponseEntity.ok(service.getAdminNotifications());
    }

    @GetMapping("/admin/unread-count")
    public ResponseEntity<?> getUnreadCount() {
        return ResponseEntity.ok(Map.of("count", service.getUnreadAdminNotificationCount()));
    }

    @PutMapping("/{id}/read")
    public ResponseEntity<?> markRead(@PathVariable String id) {
        try {
            return ResponseEntity.ok(service.markNotificationRead(id));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }
}
