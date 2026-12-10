package com.foodfusion.foodfusion.service;

import com.foodfusion.foodfusion.model.Notification;
import com.foodfusion.foodfusion.model.Order;
import com.foodfusion.foodfusion.model.User;
import com.foodfusion.foodfusion.model.Restaurant;
import com.foodfusion.foodfusion.repository.NotificationRepository;
import com.foodfusion.foodfusion.repository.OrderRepository;
import com.foodfusion.foodfusion.repository.RestaurantRepository;
import com.foodfusion.foodfusion.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Locale;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class DeliveryPartnerService {

    private final UserRepository userRepository;
    private final RestaurantRepository restaurantRepository;
    private final OrderRepository orderRepository;
    private final NotificationRepository notificationRepository;
    private final OrderService orderService;

    public DeliveryPartnerService(UserRepository userRepository,
                                  RestaurantRepository restaurantRepository,
                                  OrderRepository orderRepository,
                                  NotificationRepository notificationRepository,
                                  OrderService orderService) {
        this.userRepository = userRepository;
        this.restaurantRepository = restaurantRepository;
        this.orderRepository = orderRepository;
        this.notificationRepository = notificationRepository;
        this.orderService = orderService;
    }

    public List<User> getPartners() {
        return userRepository.findByRole("DELIVERY_PARTNER");
    }

    public User getPartnerDetails(String partnerId) {
        return getPartner(partnerId);
    }

    public User createPartner(User partner) {
        if (partner == null) throw new RuntimeException("Delivery partner data is required");
        if (partner.getName() == null || partner.getName().isBlank()) throw new RuntimeException("Name is required");
        if (partner.getEmail() == null || partner.getEmail().isBlank()) throw new RuntimeException("Email is required");
        if (partner.getPassword() == null || partner.getPassword().isBlank()) throw new RuntimeException("Password is required");
        if (userRepository.existsByEmailIgnoreCase(partner.getEmail())) throw new RuntimeException("Email already registered");

        partner.setEmail(partner.getEmail().trim().toLowerCase(Locale.ROOT));
        partner.setRole("DELIVERY_PARTNER");
        partner.setDeliveryAvailable(true);
        partner.setMappedRestaurantIds(includeDemoTrioMappings(cleanRestaurantIds(partner.getMappedRestaurantIds())));
        validateRestaurants(partner.getMappedRestaurantIds());
        return userRepository.save(partner);
    }

    public User updateRestaurantMapping(String partnerId, List<String> restaurantIds) {
        User partner = getPartner(partnerId);
        List<String> cleaned = includeDemoTrioMappings(cleanRestaurantIds(restaurantIds));
        validateRestaurants(cleaned);
        partner.setMappedRestaurantIds(cleaned);
        return userRepository.save(partner);
    }

    public User updateAvailability(String partnerId, boolean available) {
        User partner = getPartner(partnerId);
        partner.setDeliveryAvailable(available);
        User saved = userRepository.save(partner);
        // In demo mode, availability changes replace GPS updates as the trigger
        // for retrying assignment of ready orders.
        if (available) {
            orderService.autoAssignNextReadyOrderForPartner(saved.getId());
            return getPartner(saved.getId());
        }
        // If a partner becomes unavailable before pickup, release any locked
        // READY/ACCEPTED orders and route them to another eligible partner.
        orderRepository.findAllByOrderByOrderDateDesc().stream()
                .filter(order -> saved.getId().equals(order.getDeliveryPartnerId()))
                .filter(order -> Set.of("PLACED", "PREPARING", "READY_FOR_PICKUP", "ACCEPTED").contains(normalize(order.getStatus())))
                .forEach(order -> {
                    try { orderService.reassignReadyOrder(order.getOrderId() == null ? order.getId() : order.getOrderId(), saved.getId()); }
                    catch (RuntimeException ignored) { /* order remains visible to admin for follow-up */ }
                });
        return getPartner(saved.getId());
    }

    public List<Restaurant> getMappedRestaurants(String partnerId) {
        User partner = getPartner(partnerId);
        return partner.getMappedRestaurantIds().stream()
                .map(restaurantRepository::findById)
                .filter(Optional::isPresent)
                .map(Optional::get)
                .collect(Collectors.toList());
    }

    /**
     * Allows an admin to manually assign a specific order to a delivery partner.
     * The partner must be mapped to every active restaurant in the order so
     * multi-restaurant pickup remains valid.
     */
    public Order assignOrderToPartner(String orderId, String partnerId) {
        return orderService.withAssignmentLock(() -> doAssignOrderToPartner(orderId, partnerId));
    }

    private Order doAssignOrderToPartner(String orderId, String partnerId) {
        if (partnerId == null || partnerId.isBlank()) {
            throw new RuntimeException("Delivery partner is required");
        }

        User partner = getPartner(partnerId);
        Order order = getOrder(orderId);
        String status = normalize(order.getStatus());

        if (Set.of("DELIVERED", "CANCELLED").contains(status)) {
            throw new RuntimeException("A delivered or cancelled order cannot be assigned");
        }

        Set<String> orderRestaurants = order.getItems() == null
                ? Set.of()
                : order.getItems().stream()
                    .map(item -> item.getRestaurantId())
                    .filter(id -> id != null && !id.isBlank())
                    .collect(Collectors.toSet());

        Set<String> mappedRestaurants = new HashSet<>(partner.getMappedRestaurantIds());
        if (!orderRestaurants.isEmpty() && !mappedRestaurants.containsAll(orderRestaurants)) {
            Set<String> missing = new HashSet<>(orderRestaurants);
            missing.removeAll(mappedRestaurants);
            throw new RuntimeException(
                    "Partner is not mapped to all restaurants in this order. Missing restaurant IDs: "
                            + String.join(", ", missing)
            );
        }

        String previousPartnerId = order.getDeliveryPartnerId();
        if (!partner.isDeliveryAvailable() && !partner.getId().equals(previousPartnerId)) {
            throw new RuntimeException("Selected delivery partner is currently busy. Choose an available partner or resolve their active order first.");
        }
        if (hasOtherActiveOrder(partner.getId(), order.getId())) {
            throw new RuntimeException("Selected delivery partner already has another active delivery assignment.");
        }

        if (previousPartnerId != null && !previousPartnerId.isBlank() && !previousPartnerId.equals(partner.getId())) {
            releasePartnerIfNoOtherActiveOrders(previousPartnerId, order.getId());
        }

        order.setDeliveryPartnerId(partner.getId());
        order.setDeliveryPartnerName(partner.getName());
        order.setDeliveryAssignmentNote(
                "Assigned by admin to " + partner.getName() + ". Partner is mapped to every restaurant in the active order.");
        partner.setDeliveryAvailable(false);
        userRepository.save(partner);
        Order saved = orderRepository.save(order);
        notificationRepository.save(new Notification("ADMIN", "MANUAL_ASSIGNMENT", "Delivery Partner Assigned",
                "Order " + safeOrderId(saved) + " was assigned by admin to " + partner.getName() + ".", saved.getOrderId()));
        return saved;
    }

    /** Remove a manual/automatic assignment before pickup. */
    public Order unassignOrder(String orderId) {
        Order order = getOrder(orderId);
        String status = normalize(order.getStatus());
        if (Set.of("ACCEPTED", "PICKED_UP", "OUT_FOR_DELIVERY", "DELIVERED").contains(status)) {
            throw new RuntimeException("An order already in delivery cannot be unassigned");
        }
        String previousPartnerId = order.getDeliveryPartnerId();
        order.setDeliveryPartnerId(null);
        order.setDeliveryPartnerName(null);
        order.setDeliveryAssignmentNote("Delivery partner assignment cleared by admin. Assign an available partner to continue.");
        Order saved = orderRepository.save(order);
        if (previousPartnerId != null && !previousPartnerId.isBlank()) {
            releasePartnerIfNoOtherActiveOrders(previousPartnerId, order.getId());
        }
        notificationRepository.save(new Notification("ADMIN", "UNASSIGNED_ORDER", "Order Unassigned",
                "Order " + safeOrderId(saved) + " was unassigned by admin and needs a new eligible partner.", saved.getOrderId()));
        return saved;
    }

    public List<Order> getPartnerOrders(String partnerId) {
        User partner = getPartner(partnerId);
        Set<String> mapped = new HashSet<>(partner.getMappedRestaurantIds());

        return orderRepository.findAllByOrderByOrderDateDesc().stream()
                .filter(order -> {
                    String status = normalize(order.getStatus());
                    if (!Set.of("PLACED", "PREPARING", "READY_FOR_PICKUP", "ACCEPTED", "PICKED_UP", "OUT_FOR_DELIVERY").contains(status)) {
                        return false;
                    }
                    // Locked assignment: only the partner whose ID is stored on the
                    // order may see it in their actionable order list. Restaurant
                    // mapping alone must never expose another partner's assigned order.
                    return order.getDeliveryPartnerId() != null
                            && partner.getId().equals(String.valueOf(order.getDeliveryPartnerId()));
                })
                .collect(Collectors.toList());
    }

    /** Accepts a locked assignment. Acceptance does not change the assigned partner. */
    public Order acceptOrder(String partnerId, String orderId) {
        return orderService.withAssignmentLock(() -> doAcceptOrder(partnerId, orderId));
    }

    private Order doAcceptOrder(String partnerId, String orderId) {
        User partner = getPartner(partnerId);
        Order order = getOrder(orderId);
        ensurePartnerOwnsOrder(partner, order);
        ensureMappedToOrder(partner, order);
        if (!"READY_FOR_PICKUP".equals(normalize(order.getStatus()))) {
            throw new RuntimeException("Only a READY FOR PICKUP order can be accepted.");
        }
        order.setStatus("ACCEPTED");
        order.setDeliveryAssignmentNote("Accepted by assigned delivery partner " + partner.getName() + ".");
        Order saved = orderRepository.save(order);
        notificationRepository.save(new Notification("ADMIN", "ORDER_ACCEPTED", "Delivery Partner Accepted",
                "Order " + safeOrderId(saved) + " was accepted by " + partner.getName() + ".", saved.getOrderId()));
        return saved;
    }

    public Order declineOrder(String partnerId, String orderId) {
        User partner = getPartner(partnerId);
        Order order = getOrder(orderId);
        ensurePartnerOwnsOrder(partner, order);
        if (!Set.of("READY_FOR_PICKUP", "ACCEPTED").contains(normalize(order.getStatus()))) {
            throw new RuntimeException("An order can only be declined before pickup");
        }
        partner.setDeliveryAvailable(false);
        userRepository.save(partner);
        return orderService.reassignReadyOrder(orderId, partnerId);
    }

    public Order pickupOrder(String partnerId, String orderId) {
        User partner = getPartner(partnerId);
        Order order = getOrder(orderId);
        ensurePartnerOwnsOrder(partner, order);
        ensureMappedToOrder(partner, order);

        if (!"ACCEPTED".equals(normalize(order.getStatus()))) {
            throw new RuntimeException("Accept this assigned order before picking it up.");
        }
        order.setPickupTime(LocalDateTime.now());
        order.setStatus("PICKED_UP");
        partner.setDeliveryAvailable(false);
        userRepository.save(partner);
        Order saved = orderRepository.save(order);
        notificationRepository.save(new Notification("ADMIN", "ORDER_PICKED_UP", "Order Picked Up",
                "Order " + safeOrderId(saved) + " was picked up by " + partner.getName() + ".", saved.getOrderId()));
        return saved;
    }

    public Order startDelivery(String partnerId, String orderId) {
        User partner = getPartner(partnerId);
        Order order = getOrder(orderId);
        ensurePartnerOwnsOrder(partner, order);

        String currentStatus = normalize(order.getStatus());
        // One-click educational demo workflow: the assigned partner can start
        // delivery directly from READY_FOR_PICKUP. Starting delivery records
        // the pickup time and advances the same order to OUT_FOR_DELIVERY.
        if (!Set.of("READY_FOR_PICKUP", "ACCEPTED", "PICKED_UP").contains(currentStatus)) {
            throw new RuntimeException("Only a READY FOR PICKUP, ACCEPTED, or PICKED UP order can start delivery");
        }
        if (order.getPickupTime() == null) order.setPickupTime(LocalDateTime.now());
        order.setStatus("OUT_FOR_DELIVERY");
        Order saved = orderRepository.save(order);
        notificationRepository.save(new Notification("ADMIN", "OUT_FOR_DELIVERY", "Order Out for Delivery",
                "Order " + safeOrderId(saved) + " is now out for delivery with " + partner.getName() + ".", saved.getOrderId()));
        return saved;
    }

    public Order markDelivered(String partnerId, String orderId) {
        User partner = getPartner(partnerId);
        Order order = getOrder(orderId);
        ensurePartnerOwnsOrder(partner, order);

        if (!"OUT_FOR_DELIVERY".equals(normalize(order.getStatus()))) {
            throw new RuntimeException("Order must be OUT FOR DELIVERY before it can be delivered");
        }

        order.setStatus("DELIVERED");
        order.setDeliveredTime(LocalDateTime.now());
        order.setLiveLocationSharing(false);
        order.setDemoTracking(false);
        order.setDemoProgress(100);
        partner.setDeliveryAvailable(true);
        userRepository.save(partner);
        Order saved = orderRepository.save(order);

        Notification notification = new Notification(
                "ADMIN",
                "DELIVERY_COMPLETED",
                "Order Delivered",
                "Order " + safeOrderId(saved) + " was delivered by " + partner.getName() + ".",
                saved.getOrderId()
        );
        notificationRepository.save(notification);
        orderService.autoAssignNextReadyOrderForPartner(partner.getId());
        return saved;
    }

    /**
     * Presentation-safe simulated GPS. It updates the same delivery location
     * fields used by real GPS, so the customer tracking screen can display the
     * exact same workflow without requiring a second phone or physical movement.
     */
    public Order updateDemoLocation(String partnerId, String orderId, double latitude, double longitude, int progress) {
        User partner = getPartner(partnerId);
        Order order = getOrder(orderId);
        ensurePartnerOwnsOrder(partner, order);

        if (!Set.of("PICKED_UP", "OUT_FOR_DELIVERY").contains(normalize(order.getStatus()))) {
            throw new RuntimeException("Demo tracking is available after pickup.");
        }
        if (latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) {
            throw new RuntimeException("Invalid demo coordinates.");
        }

        LocalDateTime now = LocalDateTime.now();
        order.setDeliveryLatitude(latitude);
        order.setDeliveryLongitude(longitude);
        order.setDeliveryLocationUpdatedAt(now);
        order.setLiveLocationSharing(true);
        order.setDemoTracking(true);
        order.setDemoProgress(progress);
        partner.setDeliveryLatitude(latitude);
        partner.setDeliveryLongitude(longitude);
        partner.setDeliveryLocationUpdatedAt(now);
        partner.setDeliveryAvailable(false);
        userRepository.save(partner);
        return orderRepository.save(order);
    }

    public Order updateLiveLocation(String partnerId, String orderId, double latitude, double longitude) {
        User partner = getPartner(partnerId);
        Order order = getOrder(orderId);
        ensurePartnerOwnsOrder(partner, order);

        if (!Set.of("PICKED_UP", "OUT_FOR_DELIVERY").contains(normalize(order.getStatus()))) {
            throw new RuntimeException("Live location is available after pickup.");
        }

        if (latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) {
            throw new RuntimeException("Invalid GPS coordinates.");
        }

        order.setDeliveryLatitude(latitude);
        order.setDeliveryLongitude(longitude);
        LocalDateTime now = LocalDateTime.now();
        order.setDeliveryLocationUpdatedAt(now);
        order.setLiveLocationSharing(true);
        partner.setDeliveryLatitude(latitude);
        partner.setDeliveryLongitude(longitude);
        partner.setDeliveryLocationUpdatedAt(now);
        userRepository.save(partner);
        return orderRepository.save(order);
    }

    public User updatePartnerLocation(String partnerId, double latitude, double longitude, boolean available) {
        User partner = getPartner(partnerId);
        if (latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) {
            throw new RuntimeException("Invalid GPS coordinates.");
        }
        LocalDateTime now = LocalDateTime.now();
        partner.setDeliveryLatitude(latitude);
        partner.setDeliveryLongitude(longitude);
        partner.setDeliveryLocationUpdatedAt(now);
        boolean busy = orderService.hasOtherActiveOrder(partner.getId(), null);
        partner.setDeliveryAvailable(available && !busy);
        User saved = userRepository.save(partner);
        if (available && !busy) {
            orderService.autoAssignNextReadyOrderForPartner(partnerId);
        }
        return saved;
    }

    public Map<String, Object> getLiveTracking(String orderId) {
        Order order = getOrder(orderId);

        return Map.ofEntries(
                Map.entry("orderId", safeOrderId(order)),
                Map.entry("status", normalize(order.getStatus())),
                Map.entry("deliveryPartnerId", order.getDeliveryPartnerId() == null ? "" : order.getDeliveryPartnerId()),
                Map.entry("deliveryPartnerName", order.getDeliveryPartnerName() == null ? "" : order.getDeliveryPartnerName()),
                Map.entry("latitude", order.getDeliveryLatitude() == null ? 0.0 : order.getDeliveryLatitude()),
                Map.entry("longitude", order.getDeliveryLongitude() == null ? 0.0 : order.getDeliveryLongitude()),
                Map.entry("updatedAt", order.getDeliveryLocationUpdatedAt() == null ? "" : order.getDeliveryLocationUpdatedAt().toString()),
                Map.entry("liveLocationSharing", order.isLiveLocationSharing()),
                Map.entry("demoTracking", order.isDemoTracking()),
                Map.entry("demoProgress", order.getDemoProgress()),
                Map.entry("customerLatitude", order.getCustomerLatitude() == null ? 0.0 : order.getCustomerLatitude()),
                Map.entry("customerLongitude", order.getCustomerLongitude() == null ? 0.0 : order.getCustomerLongitude())
        );
    }

    public List<Notification> getAdminNotifications() {
        return notificationRepository.findByRecipientRoleOrderByCreatedAtDesc("ADMIN");
    }

    public long getUnreadAdminNotificationCount() {
        return notificationRepository.countByRecipientRoleAndReadFalse("ADMIN");
    }

    public Notification markNotificationRead(String notificationId) {
        Notification notification = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new RuntimeException("Notification not found"));
        notification.setRead(true);
        return notificationRepository.save(notification);
    }

    private boolean hasOtherActiveOrder(String partnerId, String excludedOrderId) {
        return orderService.hasOtherActiveOrder(partnerId, excludedOrderId);
    }

    private void releasePartnerIfNoOtherActiveOrders(String partnerId, String excludedOrderId) {
        orderService.releasePartnerIfNoOtherActiveOrders(partnerId, excludedOrderId);
    }

    private User getPartner(String partnerId) {
        User partner = userRepository.findById(partnerId)
                .orElseThrow(() -> new RuntimeException("Delivery partner not found"));
        if (!"DELIVERY_PARTNER".equalsIgnoreCase(partner.getRole())) {
            throw new RuntimeException("User is not a delivery partner");
        }
        if (partner.getMappedRestaurantIds() == null) partner.setMappedRestaurantIds(new ArrayList<>());
        return partner;
    }

    private Order getOrder(String orderId) {
        return orderRepository.findById(orderId)
                .or(() -> orderRepository.findByOrderId(orderId))
                .orElseThrow(() -> new RuntimeException("Order not found"));
    }

    private void ensureMappedToOrder(User partner, Order order) {
        Set<String> mapped = new HashSet<>(partner.getMappedRestaurantIds());
        Set<String> orderRestaurants = order.getItems() == null ? Set.of() : order.getItems().stream()
                .map(item -> item.getRestaurantId())
                .filter(id -> id != null && !id.isBlank())
                .collect(Collectors.toSet());
        if (orderRestaurants.isEmpty() || !mapped.containsAll(orderRestaurants)) {
            throw new RuntimeException("Delivery partner is not mapped to all restaurants in this order");
        }
    }

    private void ensurePartnerOwnsOrder(User partner, Order order) {
        if (!partner.getId().equals(order.getDeliveryPartnerId())) {
            throw new RuntimeException("This order is not assigned to this delivery partner");
        }
    }

    /** Keeps the three fixed nearby demo restaurants mapped for all demo partners. */
    private List<String> includeDemoTrioMappings(List<String> requestedIds) {
        List<String> mappings = new ArrayList<>(requestedIds == null ? List.of() : requestedIds);
        restaurantRepository.findAll().stream()
                .filter(r -> r.getName() != null)
                .filter(r -> {
                    String name = r.getName().trim().toLowerCase(Locale.ROOT);
                    return name.equals("spicy garden") || name.equals("spice garden")
                            || name.equals("pizza house") || name.equals("pizza palace")
                            || name.equals("burger house");
                })
                .map(Restaurant::getId)
                .filter(id -> id != null && !id.isBlank())
                .filter(id -> !mappings.contains(id))
                .forEach(mappings::add);
        return mappings;
    }

    private void validateRestaurants(List<String> ids) {
        for (String id : ids) {
            if (!restaurantRepository.existsById(id)) {
                throw new RuntimeException("Restaurant not found: " + id);
            }
        }
    }

    private List<String> cleanRestaurantIds(List<String> ids) {
        if (ids == null) return new ArrayList<>();
        return ids.stream().filter(id -> id != null && !id.isBlank()).map(String::trim).distinct().toList();
    }

    private String normalize(String status) {
        return status == null ? "PLACED" : status.trim().toUpperCase(Locale.ROOT);
    }

    private String safeOrderId(Order order) {
        return order.getOrderId() != null && !order.getOrderId().isBlank() ? order.getOrderId() : order.getId();
    }
}
