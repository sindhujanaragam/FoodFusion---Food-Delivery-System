package com.foodfusion.foodfusion.controller;

import com.foodfusion.foodfusion.model.Order;
import com.foodfusion.foodfusion.model.Restaurant;
import com.foodfusion.foodfusion.model.User;
import com.foodfusion.foodfusion.service.DeliveryPartnerService;
import org.springframework.http.ResponseEntity;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/delivery")
@CrossOrigin(origins = "*")
public class DeliveryPartnerController {

    private final DeliveryPartnerService service;

    public DeliveryPartnerController(DeliveryPartnerService service) {
        this.service = service;
    }

    @GetMapping("/partners")
    public ResponseEntity<List<User>> getPartners() {
        return ResponseEntity.ok(service.getPartners());
    }

    @GetMapping("/partners/{id}")
    public ResponseEntity<?> getPartner(@PathVariable String id) {
        try {
            return ResponseEntity.ok(service.getPartnerDetails(id));
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @PostMapping("/partners")
    public ResponseEntity<?> createPartner(@RequestBody User partner) {
        try {
            return ResponseEntity.ok(service.createPartner(partner));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @PutMapping("/partners/{id}/restaurants")
    public ResponseEntity<?> mapRestaurants(@PathVariable String id,
                                            @RequestBody Map<String, List<String>> request) {
        try {
            return ResponseEntity.ok(service.updateRestaurantMapping(id, request.get("restaurantIds")));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @GetMapping("/partners/{id}/restaurants")
    public ResponseEntity<List<Restaurant>> getMappedRestaurants(@PathVariable String id) {
        return ResponseEntity.ok(service.getMappedRestaurants(id));
    }

    @PutMapping("/partners/{id}/availability")
    public ResponseEntity<?> updateAvailability(@PathVariable String id,
                                                @RequestBody Map<String, Boolean> request) {
        try {
            return ResponseEntity.ok(service.updateAvailability(id, Boolean.TRUE.equals(request.get("available"))));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @PutMapping("/orders/{orderId}/assign")
    public ResponseEntity<?> assignOrder(@PathVariable String orderId,
                                         @RequestBody Map<String, String> request) {
        try {
            return ResponseEntity.ok(service.assignOrderToPartner(orderId, request.get("partnerId")));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("message", e.getMessage()));
        }
    }

    @PutMapping("/orders/{orderId}/unassign")
    public ResponseEntity<?> unassignOrder(@PathVariable String orderId) {
        try {
            return ResponseEntity.ok(service.unassignOrder(orderId));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("message", e.getMessage()));
        }
    }

    @GetMapping("/partners/{id}/orders")
    public ResponseEntity<?> getOrders(@PathVariable String id) {
        try {
            return ResponseEntity.ok(service.getPartnerOrders(id));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @PutMapping("/partners/{partnerId}/orders/{orderId}/decline")
    public ResponseEntity<?> decline(@PathVariable String partnerId, @PathVariable String orderId) {
        try {
            return ResponseEntity.ok(service.declineOrder(partnerId, orderId));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @PutMapping("/partners/{partnerId}/orders/{orderId}/accept")
    public ResponseEntity<?> accept(@PathVariable String partnerId, @PathVariable String orderId) {
        try {
            return ResponseEntity.ok(service.acceptOrder(partnerId, orderId));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @PutMapping("/partners/{partnerId}/orders/{orderId}/pickup")
    public ResponseEntity<?> pickup(@PathVariable String partnerId, @PathVariable String orderId) {
        try {
            return ResponseEntity.ok(service.pickupOrder(partnerId, orderId));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @PutMapping("/partners/{partnerId}/orders/{orderId}/start")
    public ResponseEntity<?> start(@PathVariable String partnerId, @PathVariable String orderId) {
        try {
            return ResponseEntity.ok(service.startDelivery(partnerId, orderId));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @PutMapping("/partners/{id}/location")
    public ResponseEntity<?> updatePartnerLocation(@PathVariable String id,
                                                    @RequestBody Map<String, Object> request) {
        try {
            double latitude = ((Number) request.get("latitude")).doubleValue();
            double longitude = ((Number) request.get("longitude")).doubleValue();
            boolean available = !Boolean.FALSE.equals(request.get("available"));
            return ResponseEntity.ok(service.updatePartnerLocation(id, latitude, longitude, available));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage() == null ? "Invalid location" : e.getMessage()));
        }
    }

    @PutMapping("/partners/{partnerId}/orders/{orderId}/demo-location")
    public ResponseEntity<?> updateDemoLocation(@PathVariable String partnerId,
                                                 @PathVariable String orderId,
                                                 @RequestBody Map<String, Object> request) {
        try {
            double latitude = ((Number) request.get("latitude")).doubleValue();
            double longitude = ((Number) request.get("longitude")).doubleValue();
            int progress = request.get("progress") == null ? 0 : ((Number) request.get("progress")).intValue();
            return ResponseEntity.ok(service.updateDemoLocation(partnerId, orderId, latitude, longitude, progress));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage() == null ? "Unable to update demo location" : e.getMessage()));
        }
    }

    @PutMapping("/partners/{partnerId}/orders/{orderId}/location")
    public ResponseEntity<?> updateLocation(@PathVariable String partnerId,
                                            @PathVariable String orderId,
                                            @RequestBody Map<String, Double> request) {
        try {
            Double latitude = request.get("latitude");
            Double longitude = request.get("longitude");
            if (latitude == null || longitude == null) {
                return ResponseEntity.badRequest().body(Map.of("message", "Latitude and longitude are required"));
            }
            return ResponseEntity.ok(service.updateLiveLocation(partnerId, orderId, latitude, longitude));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @GetMapping("/tracking/order/{orderId}")
    public ResponseEntity<?> tracking(@PathVariable String orderId) {
        try {
            return ResponseEntity.ok(service.getLiveTracking(orderId));
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @PutMapping("/partners/{partnerId}/orders/{orderId}/delivered")
    public ResponseEntity<?> delivered(@PathVariable String partnerId, @PathVariable String orderId) {
        try {
            return ResponseEntity.ok(service.markDelivered(partnerId, orderId));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }
}
