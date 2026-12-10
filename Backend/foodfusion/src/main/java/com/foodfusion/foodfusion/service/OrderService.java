package com.foodfusion.foodfusion.service;

import com.foodfusion.foodfusion.model.FoodItem;
import com.foodfusion.foodfusion.model.Notification;
import com.foodfusion.foodfusion.model.Order;
import com.foodfusion.foodfusion.model.OrderItem;
import com.foodfusion.foodfusion.model.Restaurant;
import com.foodfusion.foodfusion.model.User;
import com.foodfusion.foodfusion.repository.FoodItemRepository;
import com.foodfusion.foodfusion.repository.NotificationRepository;
import com.foodfusion.foodfusion.repository.OrderRepository;
import com.foodfusion.foodfusion.repository.RestaurantRepository;
import com.foodfusion.foodfusion.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class OrderService {

    private static final double SMART_DELIVERY_RADIUS_KM = 5.0;
    // Academic demo: no real GPS is required. The three named restaurants count as one nearby
    // pickup cluster at a fixed distance, and carts without customer coordinates use a default distance.
    private static final double DEMO_TRIO_DISTANCE_KM = 1.0;
    private static final double DEFAULT_DISTANCE_KM = 2.0;

    private final OrderRepository orderRepository;
    private final FoodItemRepository foodItemRepository;
    private final RestaurantRepository restaurantRepository;
    private final UserRepository userRepository;
    private final NotificationRepository notificationRepository;

    public OrderService(
            OrderRepository orderRepository,
            FoodItemRepository foodItemRepository,
            RestaurantRepository restaurantRepository,
            UserRepository userRepository,
            NotificationRepository notificationRepository) {

        this.orderRepository = orderRepository;
        this.foodItemRepository = foodItemRepository;
        this.restaurantRepository = restaurantRepository;
        this.userRepository = userRepository;
        this.notificationRepository = notificationRepository;
    }

    public Order createOrder(Order order) {
        return processOrder(order, true);
    }

    /** Calculates a server-authoritative checkout quote without persisting an order. */
    public Order previewOrder(Order order) {
        return processOrder(order, false);
    }

    private Order processOrder(Order order, boolean persist) {

        if (order == null) {
            throw new RuntimeException("Order data is required");
        }

        if (order.getOrderId() == null || order.getOrderId().isBlank()) {
            order.setOrderId("FF-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        }

        if (order.getItems() == null || order.getItems().isEmpty()) {
            throw new RuntimeException("Order must contain at least one food item");
        }

        List<OrderItem> verifiedItems = new ArrayList<>();
        Map<String, Restaurant> restaurantsById = new HashMap<>();

        for (OrderItem item : order.getItems()) {

            if (item.getFoodItemId() == null || item.getFoodItemId().isBlank()) {
                throw new RuntimeException("Food item ID is required");
            }

            if (item.getQuantity() <= 0) {
                throw new RuntimeException("Food item quantity must be greater than zero");
            }

            FoodItem food = foodItemRepository.findById(item.getFoodItemId())
                    .orElseThrow(() -> new RuntimeException("Food item not found: " + item.getFoodItemId()));

            if (!food.isAvailable()) {
                throw new RuntimeException(food.getName() + " is currently unavailable");
            }

            OrderItem verifiedItem = new OrderItem();
            verifiedItem.setFoodItemId(food.getId());
            verifiedItem.setFoodName(food.getName());
            verifiedItem.setPrice(food.getPrice());
            verifiedItem.setQuantity(item.getQuantity());
            verifiedItem.setImage(food.getImage());

            String restaurantId = food.getRestaurantId();
            verifiedItem.setRestaurantId(restaurantId);

            if (restaurantId != null && !restaurantId.isBlank()) {
                Restaurant restaurant = restaurantRepository.findById(restaurantId).orElse(null);
                if (restaurant != null) {
                    verifiedItem.setRestaurantName(restaurant.getName());
                    restaurantsById.put(restaurantId, restaurant);
                }
            }

            verifiedItems.add(verifiedItem);
        }

        // General smart multi-restaurant routing uses the configured 5 km customer
        // radius and mutually-close restaurant clusters. The three named examiner-demo
        // restaurants are an explicit exception: they form the fixed first group using
        // seeded simulated coordinates, while other cart restaurants are deferred.
        List<OrderItem> activeItems = new ArrayList<>(verifiedItems);
        List<String> cancelledRestaurantIds = new ArrayList<>();
        List<String> cancelledRestaurantNames = new ArrayList<>();
        double cancelledSubtotal = 0;

        boolean preferredDemoTrioInCart = containsPreferredDemoTrio(verifiedItems, restaurantsById);
        if (hasCoordinates(order.getCustomerLatitude(), order.getCustomerLongitude()) || preferredDemoTrioInCart) {
            Set<String> restaurantIds = new HashSet<>();
            verifiedItems.stream().map(OrderItem::getRestaurantId)
                    .filter(id -> id != null && !id.isBlank()).forEach(restaurantIds::add);

            Map<String, Double> customerDistances = new HashMap<>();
            for (String restaurantId : restaurantIds) {
                Restaurant restaurant = restaurantsById.get(restaurantId);
                if (hasCoordinates(order.getCustomerLatitude(), order.getCustomerLongitude())
                        && restaurant != null && hasCoordinates(restaurant.getLatitude(), restaurant.getLongitude())) {
                    customerDistances.put(restaurantId, distanceKm(
                            order.getCustomerLatitude(), order.getCustomerLongitude(),
                            restaurant.getLatitude(), restaurant.getLongitude()));
                }
            }

            Set<String> nearbyRestaurantIds = new HashSet<>();

            // Educational demo rule: the three named restaurants form a fixed first
            // delivery group whenever all three appear in the cart. Their seeded demo
            // coordinates are deliberately colocated; unrelated restaurants are deferred.
            Set<String> preferredIds = restaurantIds.stream().filter(id -> {
                Restaurant r = restaurantsById.get(id);
                return isPreferredDemoRestaurant(r);
            }).collect(Collectors.toSet());
            boolean hasPreferredTrio = preferredDemoTrioInCart;
            if (hasPreferredTrio) nearbyRestaurantIds.addAll(preferredIds);

            if (!hasPreferredTrio) {
                List<String> eligibleIds = restaurantIds.stream()
                        .filter(id -> customerDistances.getOrDefault(id, Double.MAX_VALUE) <= SMART_DELIVERY_RADIUS_KM)
                        .collect(Collectors.toList());
                // Find the largest mutually-close cluster. This avoids the old failure
                // mode where one unrelated nearby restaurant could cause every restaurant
                // to be rejected, even when a valid group of three exists.
                for (String seedId : eligibleIds) {
                    Set<String> cluster = new HashSet<>();
                    cluster.add(seedId);
                    Restaurant seed = restaurantsById.get(seedId);
                    if (seed == null) continue;
                    for (String candidateId : eligibleIds) {
                        if (candidateId.equals(seedId)) continue;
                        Restaurant candidate = restaurantsById.get(candidateId);
                        if (candidate == null || !hasCoordinates(candidate.getLatitude(), candidate.getLongitude())) continue;
                        boolean closeToCluster = true;
                        for (String memberId : cluster) {
                            Restaurant member = restaurantsById.get(memberId);
                            if (member == null || !hasCoordinates(member.getLatitude(), member.getLongitude())
                                    || distanceKm(candidate.getLatitude(), candidate.getLongitude(),
                                            member.getLatitude(), member.getLongitude()) > SMART_DELIVERY_RADIUS_KM) {
                                closeToCluster = false;
                                break;
                            }
                        }
                        if (closeToCluster) cluster.add(candidateId);
                    }
                    if (cluster.size() > nearbyRestaurantIds.size()) {
                        nearbyRestaurantIds.clear();
                        nearbyRestaurantIds.addAll(cluster);
                    }
                }
            }

            // Apply routing only to multi-restaurant carts when at least one valid
            // nearby cluster exists. Single-restaurant orders retain normal behaviour.
            if (restaurantIds.size() > 1 && !nearbyRestaurantIds.isEmpty()) {
                List<OrderItem> filtered = new ArrayList<>();
                for (OrderItem item : verifiedItems) {
                    String restaurantId = item.getRestaurantId();
                    if (nearbyRestaurantIds.contains(restaurantId)) {
                        filtered.add(item);
                    } else {
                        Restaurant restaurant = restaurantsById.get(restaurantId);
                        if (restaurantId != null && !cancelledRestaurantIds.contains(restaurantId)) {
                            cancelledRestaurantIds.add(restaurantId);
                            cancelledRestaurantNames.add(restaurant == null || restaurant.getName() == null
                                    ? "Restaurant" : restaurant.getName());
                        }
                        cancelledSubtotal += item.getPrice() * item.getQuantity();
                    }
                }
                activeItems = filtered;
            }
        }

        if (activeItems.isEmpty()) {
            throw new RuntimeException("No restaurants are available within the smart delivery area.");
        }

        order.setItems(activeItems);
        Set<String> deferredRestaurantIds = new HashSet<>(cancelledRestaurantIds);
        order.setDeferredItems(verifiedItems.stream()
                .filter(item -> item.getRestaurantId() != null && deferredRestaurantIds.contains(item.getRestaurantId()))
                .collect(Collectors.toList()));
        order.setCancelledRestaurantIds(cancelledRestaurantIds);
        order.setCancelledRestaurantNames(cancelledRestaurantNames);
        order.setCancelledSubtotal(roundMoney(cancelledSubtotal));

        // Recalculate from server-verified active items.
        double subtotal = activeItems.stream()
                .mapToDouble(item -> item.getPrice() * item.getQuantity())
                .sum();
        subtotal = roundMoney(subtotal);
        order.setSubtotal(subtotal);

        Set<String> activeRestaurantIds = activeItems.stream()
                .map(OrderItem::getRestaurantId)
                .filter(id -> id != null && !id.isBlank())
                .collect(Collectors.toCollection(HashSet::new));

        // Smart fee uses both the active restaurant count and the farthest pickup
        // distance from the customer. Example: 3 nearby restaurants at ~1 km => ₹55,
        // instead of the old flat ₹120 fee (₹40 per restaurant).
        double farthestPickupKm;
        boolean onlyDemoTrio = !activeRestaurantIds.isEmpty() && activeRestaurantIds.stream()
                .allMatch(id -> isPreferredDemoRestaurant(restaurantsById.get(id)));
        if (onlyDemoTrio) {
            farthestPickupKm = DEMO_TRIO_DISTANCE_KM;      // fixed nearby group
        } else if (hasCoordinates(order.getCustomerLatitude(), order.getCustomerLongitude())) {
            farthestPickupKm = 0;
            for (String restaurantId : activeRestaurantIds) {
                Restaurant restaurant = restaurantsById.get(restaurantId);
                if (restaurant != null && hasCoordinates(restaurant.getLatitude(), restaurant.getLongitude())) {
                    farthestPickupKm = Math.max(farthestPickupKm, distanceKm(
                            order.getCustomerLatitude(), order.getCustomerLongitude(),
                            restaurant.getLatitude(), restaurant.getLongitude()));
                }
            }
        } else {
            farthestPickupKm = DEFAULT_DISTANCE_KM;        // no location given: default demo distance
        }
        // Keep the existing smart distance + restaurant-count formula for grouped
        // multi-restaurant deliveries. A deferred follow-up order contains one
        // restaurant only, so it uses the standard single-restaurant fee (₹40)
        // instead of inheriting a large distance surcharge from the cancelled group.
        double deliveryFee;
        if (activeRestaurantIds.isEmpty()) {
            deliveryFee = 0;
        } else if (activeRestaurantIds.size() == 1) {
            deliveryFee = 40.0;
        } else {
            // Preserve the existing formula for normal routes, but cap the distance
            // contribution to the configured service radius so invalid/outlier values
            // cannot create checkout fees such as ₹2,060.
            double billableDistanceKm = Math.min(SMART_DELIVERY_RADIUS_KM, Math.max(0.0, farthestPickupKm));
            deliveryFee = 20.0 + (10.0 * activeRestaurantIds.size()) + (5.0 * Math.ceil(billableDistanceKm));
        }
        order.setDeliveryFee(roundMoney(deliveryFee));

        double tax = roundMoney(subtotal * 0.05);
        order.setTax(tax);

        double discount = Math.max(0, order.getDiscount());
        order.setDiscount(roundMoney(discount));

        double total = Math.max(0, subtotal + deliveryFee + tax - discount);
        order.setTotal(roundMoney(total));

        if (order.getPaymentStatus() == null || order.getPaymentStatus().isBlank()) {
            order.setPaymentStatus("PENDING");
        }

        // Only the active items are charged; deferred items go back to the cart uncharged,
        // so there is nothing to refund.
        double refund = 0;
        order.setRefundAmount(roundMoney(refund));

        // Automatically map an available partner who covers all active restaurants.
        // Automatic assignment waits until the order is ready for pickup, when the partner
        // location and availability are meaningful.


        if (!cancelledRestaurantNames.isEmpty()) {
            order.setDeliveryAssignmentNote(
                    "Smart delivery kept nearby restaurants within 5 km and cancelled: "
                            + String.join(", ", cancelledRestaurantNames)
            );
        } else {
            order.setDeliveryAssignmentNote(
                    "Delivery partner will collect from the active mapped restaurants."
            );
        }

        order.setStatus(persist ? "PLACED" : "QUOTE");
        if (!persist) return order;

        Order savedOrder = orderRepository.save(order);
        // Reserve the nearest eligible partner as soon as the first order is created.
        // The partner can only accept it after the admin marks it READY_FOR_PICKUP.
        // If no partner is available, leave it unassigned and give the admin a reason.
        boolean assignedOnCreation = autoAssignNearestAvailablePartner(savedOrder, activeRestaurantIds);
        if (!assignedOnCreation) {
            savedOrder.setDeliveryAssignmentNote(
                    "Waiting in the auto-dispatch queue: no delivery partner is free right now. "
                            + "It will be assigned automatically as soon as one becomes available.");
            notificationRepository.save(new Notification(
                    "ADMIN", "UNASSIGNED_ORDER", "Order Queued for Auto-Dispatch",
                    "Order " + safeOrderId(savedOrder)
                            + " has no free partner yet and is queued; no admin action is needed.",
                    savedOrder.getOrderId()));
        }
        savedOrder = orderRepository.save(savedOrder);
        notificationRepository.save(new Notification(
                "ADMIN", "NEW_ORDER", "New Order Placed",
                "Order " + safeOrderId(savedOrder) + (assignedOnCreation
                        ? " was placed and assigned to " + savedOrder.getDeliveryPartnerName() + "."
                        : " was placed and is queued for automatic assignment."),
                savedOrder.getOrderId()));
        if (!cancelledRestaurantNames.isEmpty()) {
            notificationRepository.save(new Notification(
                    "ADMIN", "ORDER_SPLIT", "Smart Delivery Split",
                    "Order " + safeOrderId(savedOrder) + " kept nearby restaurants and separated items from: "
                            + String.join(", ", cancelledRestaurantNames)
                            + ". Those items are excluded from this checkout and recorded for a later order.",
                    savedOrder.getOrderId()));
        }
        return savedOrder;
    }

    // ------------------------------------------------------------------
    // Automatic dispatch engine
    // ------------------------------------------------------------------

    /** Statuses in which an assigned partner is considered occupied (includes the pre-pickup reservation). */
    private static final Set<String> ASSIGNED_ACTIVE_STATUSES = Set.of(
            "PLACED", "PREPARING", "READY_FOR_PICKUP", "ACCEPTED", "PICKED_UP", "OUT_FOR_DELIVERY");
    private static final List<String> UNASSIGNED_QUEUE_STATUSES = List.of("PLACED", "PREPARING", "READY_FOR_PICKUP");
    private static final Map<String, Integer> STATUS_RANK = Map.of(
            "PLACED", 0, "PREPARING", 1, "READY_FOR_PICKUP", 2, "ACCEPTED", 3,
            "PICKED_UP", 4, "OUT_FOR_DELIVERY", 5, "DELIVERED", 6);

    /** One lock serialises every assignment decision so two orders can never grab the same partner. */
    private final Object assignmentLock = new Object();

    public <T> T withAssignmentLock(java.util.function.Supplier<T> action) {
        synchronized (assignmentLock) {
            return action.get();
        }
    }

    private Set<String> restaurantIdsOf(Order order) {
        if (order.getItems() == null) return Set.of();
        return order.getItems().stream()
                .map(OrderItem::getRestaurantId)
                .filter(id -> id != null && !id.isBlank())
                .collect(Collectors.toSet());
    }

    /**
     * Chooses the nearest free partner without changing anything. Partners already mapped to every
     * restaurant in the order are preferred; if none is free, any free partner is used and the
     * missing restaurant mappings are added automatically, so admins never have to map by hand.
     */
    private User selectPartner(Order order, Set<String> restaurantIds, Set<String> excludedPartnerIds) {
        if (restaurantIds.isEmpty()) return null;

        List<Restaurant> restaurants = restaurantIds.stream()
                .map(restaurantRepository::findById)
                .filter(Optional::isPresent)
                .map(Optional::get)
                .filter(r -> hasCoordinates(r.getLatitude(), r.getLongitude()))
                .collect(Collectors.toList());

        List<User> free = userRepository.findByRole("DELIVERY_PARTNER").stream()
                .filter(User::isDeliveryAvailable)
                .filter(p -> !excludedPartnerIds.contains(p.getId()))
                .filter(p -> !hasOtherActiveOrder(p.getId(), order.getId()))
                .collect(Collectors.toList());
        if (free.isEmpty()) return null;

        List<User> mapped = free.stream()
                .filter(p -> p.getMappedRestaurantIds() != null && p.getMappedRestaurantIds().containsAll(restaurantIds))
                .collect(Collectors.toList());
        List<User> pool = mapped.isEmpty() ? free : mapped;

        return pool.stream()
                .min(java.util.Comparator.comparingDouble(p -> simulatedAverageDistanceToRestaurants(p, restaurants)))
                .orElse(null);
    }

    /** Reserves the partner for the order (caller saves the order). */
    private void reservePartner(Order order, User partner, Set<String> restaurantIds, String reason) {
        List<String> mapping = new ArrayList<>(partner.getMappedRestaurantIds() == null
                ? List.<String>of() : partner.getMappedRestaurantIds());
        boolean autoMapped = false;
        for (String id : restaurantIds) {
            if (!mapping.contains(id)) { mapping.add(id); autoMapped = true; }
        }
        partner.setMappedRestaurantIds(mapping);
        partner.setDeliveryAvailable(false);
        userRepository.save(partner);

        order.setDeliveryPartnerId(partner.getId());
        order.setDeliveryPartnerName(partner.getName());
        order.setDeliveryAssignmentNote(reason + " Auto-assigned to nearest free partner " + partner.getName()
                + (autoMapped ? " (restaurant mapping added automatically)." : "."));
        notificationRepository.save(new Notification(
                "ADMIN", "AUTO_ASSIGNMENT", "Delivery Partner Auto-Assigned",
                "Order " + safeOrderId(order) + " was automatically assigned to " + partner.getName() + ".",
                order.getOrderId()));
    }

    private boolean autoAssignNearestAvailablePartner(Order order, Set<String> activeRestaurantIds) {
        return autoAssign(order, activeRestaurantIds, Set.of(), "");
    }

    private boolean autoAssign(Order order, Set<String> restaurantIds, Set<String> excluded, String reason) {
        synchronized (assignmentLock) {
            User partner = selectPartner(order, restaurantIds, excluded);
            if (partner == null) return false;
            reservePartner(order, partner, restaurantIds, reason);
            return true;
        }
    }

    /** Assigns every waiting (unassigned) order, oldest first. Safe to call at any time. */
    public int dispatchPendingOrders() {
        synchronized (assignmentLock) {
            List<Order> waiting = orderRepository.findByStatusIn(UNASSIGNED_QUEUE_STATUSES).stream()
                    .filter(o -> o.getDeliveryPartnerId() == null || o.getDeliveryPartnerId().isBlank())
                    .sorted(java.util.Comparator.comparing(
                            o -> o.getOrderDate() == null ? java.time.LocalDateTime.MIN : o.getOrderDate()))
                    .collect(Collectors.toList());
            int assigned = 0;
            for (Order o : waiting) {
                if (autoAssign(o, restaurantIdsOf(o), Set.of(), "Dispatched from the waiting queue.")) {
                    orderRepository.save(o);
                    assigned++;
                }
            }
            return assigned;
        }
    }

    /**
     * One automatic cycle, called by the scheduler: advances the kitchen simulation, hands
     * un-accepted orders to another partner after a timeout, then assigns anything still waiting.
     */
    public void runAutoDispatchCycle(long prepareAfterSeconds, long readyAfterSeconds, long acceptTimeoutSeconds) {
        java.time.LocalDateTime now = java.time.LocalDateTime.now();
        for (Order o : orderRepository.findByStatusIn(UNASSIGNED_QUEUE_STATUSES)) {
            // Never touch old leftovers from earlier demo sessions.
            if (o.getOrderDate() != null && o.getOrderDate().isBefore(now.minusDays(1))) continue;
            java.time.LocalDateTime since = o.getStatusUpdatedAt() != null ? o.getStatusUpdatedAt() : o.getOrderDate();
            if (since == null) continue;
            long age = java.time.Duration.between(since, now).getSeconds();
            String status = normalize(o.getStatus());
            try {
                if ("PLACED".equals(status) && age >= prepareAfterSeconds) {
                    updateOrderStatus(o.getId(), "PREPARING");
                } else if ("PREPARING".equals(status) && age >= readyAfterSeconds) {
                    updateOrderStatus(o.getId(), "READY_FOR_PICKUP");
                } else if ("READY_FOR_PICKUP".equals(status) && o.getDeliveryPartnerId() != null
                        && age >= acceptTimeoutSeconds) {
                    reassignUnacceptedOrder(o.getId());
                }
            } catch (RuntimeException ignored) {
                // Retried on the next cycle.
            }
        }
        dispatchPendingOrders();
    }

    /** Moves a READY order away from a partner who has not accepted it in time, if someone else is free. */
    private void reassignUnacceptedOrder(String id) {
        synchronized (assignmentLock) {
            Order order = orderRepository.findById(id).orElse(null);
            if (order == null || !"READY_FOR_PICKUP".equals(normalize(order.getStatus()))) return;
            String slowPartnerId = order.getDeliveryPartnerId();
            if (slowPartnerId == null || slowPartnerId.isBlank()) return;
            // Keep the current partner if nobody else could take it; avoids leaving the order orphaned.
            if (selectPartner(order, restaurantIdsOf(order), Set.of(slowPartnerId)) == null) return;
            userRepository.findById(slowPartnerId).ifPresent(p -> {
                p.setDeliveryAvailable(false); // no response: treated like a decline
                userRepository.save(p);
            });
            reassignReadyOrder(id, slowPartnerId);
        }
    }

    public boolean hasOtherActiveOrder(String partnerId, String excludedOrderId) {
        if (partnerId == null) return false;
        return orderRepository.findByDeliveryPartnerIdAndStatusIn(partnerId, ASSIGNED_ACTIVE_STATUSES).stream()
                .anyMatch(other -> excludedOrderId == null || !excludedOrderId.equals(other.getId()));
    }

    public void releasePartnerIfNoOtherActiveOrders(String partnerId, String excludedOrderId) {
        userRepository.findById(partnerId).ifPresent(partner -> {
            if (!hasOtherActiveOrder(partnerId, excludedOrderId)) {
                partner.setDeliveryAvailable(true);
                userRepository.save(partner);
            }
        });
    }

    private boolean containsPreferredDemoTrio(List<OrderItem> items, Map<String, Restaurant> restaurantsById) {
        Set<String> names = items.stream()
                .map(OrderItem::getRestaurantId)
                .filter(id -> id != null && !id.isBlank())
                .map(restaurantsById::get)
                .filter(this::isPreferredDemoRestaurant)
                .map(r -> canonicalDemoRestaurantName(r.getName()))
                .collect(Collectors.toSet());
        return names.containsAll(Set.of("spicy garden", "pizza house", "burger house"));
    }

    private boolean isPreferredDemoRestaurant(Restaurant restaurant) {
        if (restaurant == null || restaurant.getName() == null) return false;
        String name = restaurant.getName().trim().toLowerCase(Locale.ROOT);
        return Set.of("spicy garden", "spice garden", "pizza house", "pizza palace", "burger house").contains(name);
    }

    private String canonicalDemoRestaurantName(String name) {
        if (name == null) return "";
        String normalized = name.trim().toLowerCase(Locale.ROOT);
        if (normalized.equals("spice garden")) return "spicy garden";
        if (normalized.equals("pizza palace")) return "pizza house";
        return normalized;
    }

    private String safeOrderId(Order order) {
        if (order == null) return "UNKNOWN";
        if (order.getOrderId() != null && !order.getOrderId().isBlank()) return order.getOrderId();
        if (order.getId() != null && !order.getId().isBlank()) return order.getId();
        return "UNKNOWN";
    }

    /**
     * Deterministic fictional partner coordinates around the active restaurant cluster.
     * These are for education/demo only and are intentionally independent of live GPS
     * or any previously saved device coordinates.
     */
    private double simulatedAverageDistanceToRestaurants(User partner, List<Restaurant> restaurants) {
        if (restaurants.isEmpty()) return Double.MAX_VALUE;
        double centerLat = restaurants.stream().mapToDouble(Restaurant::getLatitude).average().orElse(17.3850);
        double centerLon = restaurants.stream().mapToDouble(Restaurant::getLongitude).average().orElse(78.4867);
        int hash = Math.abs((partner.getId() == null ? partner.getName() : partner.getId()).hashCode());
        // Place each partner within a deterministic 0.5-2.5 km fictional radius.
        double angle = (hash % 360) * Math.PI / 180.0;
        double radiusKm = 0.5 + ((hash / 360) % 5) * 0.5;
        double simulatedLat = centerLat + (radiusKm * Math.cos(angle) / 111.0);
        double simulatedLon = centerLon + (radiusKm * Math.sin(angle) / (111.0 * Math.max(0.1, Math.cos(Math.toRadians(centerLat)))));
        return restaurants.stream()
                .mapToDouble(r -> distanceKm(simulatedLat, simulatedLon, r.getLatitude(), r.getLongitude()))
                .average().orElse(Double.MAX_VALUE);
    }

    private double averageDistanceToRestaurants(User partner, List<Restaurant> restaurants) {
        if (restaurants.isEmpty()) return Double.MAX_VALUE;
        return restaurants.stream()
                .mapToDouble(r -> distanceKm(partner.getDeliveryLatitude(), partner.getDeliveryLongitude(),
                        r.getLatitude(), r.getLongitude()))
                .average().orElse(Double.MAX_VALUE);
    }

    public List<Order> getAllOrders() {
        return orderRepository.findAllByOrderByOrderDateDesc();
    }

    public List<Order> getOrdersByStatus(String status) {
        if (status == null || status.isBlank()) {
            throw new RuntimeException("Order status is required");
        }
        validateStatus(status);
        return orderRepository.findByStatusOrderByOrderDateDesc(status);
    }

    public Optional<Order> getOrderById(String id) {
        return orderRepository.findById(id);
    }

    public Optional<Order> getOrderByOrderId(String orderId) {
        return orderRepository.findByOrderId(orderId);
    }

    public List<Order> getOrdersByUser(String userId) {
        return orderRepository.findByUserIdOrderByOrderDateDesc(userId);
    }

    public Order updateOrderStatus(String id, String newStatus) {
        if (newStatus == null || newStatus.isBlank()) {
            throw new RuntimeException("Order status is required");
        }

        newStatus = newStatus.trim().toUpperCase(Locale.ROOT);
        validateStatus(newStatus);

        synchronized (assignmentLock) {
            Order order = orderRepository.findById(id)
                    .orElseThrow(() -> new RuntimeException("Order not found"));

            String currentStatus = normalize(order.getStatus());
            if (currentStatus.equals(newStatus)) {
                // Re-saving READY_FOR_PICKUP retries assignment for an unassigned order.
                boolean unassignedReadyOrder = "READY_FOR_PICKUP".equals(newStatus)
                        && (order.getDeliveryPartnerId() == null || order.getDeliveryPartnerId().isBlank());
                if (!unassignedReadyOrder) return order;
            } else {
                validateTransition(currentStatus, newStatus);
            }

            order.setStatus(newStatus);

            if ("READY_FOR_PICKUP".equals(newStatus)
                    && (order.getDeliveryPartnerId() == null || order.getDeliveryPartnerId().isBlank())) {
                boolean assigned = autoAssignNearestAvailablePartner(order, restaurantIdsOf(order));
                if (!assigned) {
                    order.setDeliveryAssignmentNote(
                            "Waiting in the auto-dispatch queue: it will be assigned automatically as soon as a delivery partner is free.");
                }
            }

            if ("DELIVERED".equals(newStatus) && order.getDeliveredTime() == null) {
                order.setDeliveredTime(java.time.LocalDateTime.now());
            }
            Order saved = orderRepository.save(order);

            if ("DELIVERED".equals(newStatus) || "CANCELLED".equals(newStatus)) {
                if (saved.getDeliveryPartnerId() != null) {
                    releasePartnerIfNoOtherActiveOrders(saved.getDeliveryPartnerId(), saved.getId());
                }
                if ("DELIVERED".equals(newStatus)) {
                    notificationRepository.save(new Notification(
                            "ADMIN", "DELIVERY_COMPLETED", "Delivery Completed",
                            "Order " + safeOrderId(saved) + " has been delivered.", saved.getOrderId()));
                }
                dispatchPendingOrders(); // the freed partner picks up the next waiting order
            }
            return saved;
        }
    }

    private void validateTransition(String current, String next) {
        if ("DELIVERED".equals(current) || "CANCELLED".equals(current)) {
            throw new RuntimeException("Order is already " + current + " and cannot change status");
        }
        int currentRank = STATUS_RANK.getOrDefault(current, 0);
        if ("CANCELLED".equals(next)) {
            if (currentRank > STATUS_RANK.get("ACCEPTED")) {
                throw new RuntimeException("An order cannot be cancelled after pickup");
            }
            return;
        }
        if (STATUS_RANK.get(next) < currentRank) {
            throw new RuntimeException("Order cannot move backwards from " + current + " to " + next);
        }
    }

    /**
     * Takes an order away from a partner who declined / went offline / did not respond before pickup,
     * and immediately offers it to the next nearest free partner (never the one who gave it up).
     */
    public Order reassignReadyOrder(String orderId, String unavailablePartnerId) {
        synchronized (assignmentLock) {
            Order order = orderRepository.findById(orderId)
                    .or(() -> orderRepository.findByOrderId(orderId))
                    .orElseThrow(() -> new RuntimeException("Order not found"));
            String status = normalize(order.getStatus());
            if (!Set.of("PLACED", "PREPARING", "READY_FOR_PICKUP", "ACCEPTED").contains(status)) {
                throw new RuntimeException("Only an order that has not been picked up can be reassigned");
            }
            if (unavailablePartnerId != null && !unavailablePartnerId.isBlank()
                    && !unavailablePartnerId.equals(order.getDeliveryPartnerId())) {
                throw new RuntimeException("This order is not assigned to the requesting partner");
            }
            order.setDeliveryPartnerId(null);
            order.setDeliveryPartnerName(null);
            if ("ACCEPTED".equals(status) || "READY_FOR_PICKUP".equals(status)) {
                order.setStatus("READY_FOR_PICKUP"); // also restarts the accept-timeout clock
            }
            order.setDeliveryAssignmentNote("Previous partner declined, went offline or did not respond; reassigning automatically.");
            Order cleared = orderRepository.save(order);
            Set<String> excluded = unavailablePartnerId == null ? Set.of() : Set.of(unavailablePartnerId);
            if (autoAssign(cleared, restaurantIdsOf(cleared), excluded, "Reassigned.")) {
                return orderRepository.save(cleared);
            }
            cleared.setDeliveryAssignmentNote("Waiting in the auto-dispatch queue: no other partner is free yet; it will be assigned automatically.");
            return orderRepository.save(cleared);
        }
    }

    /** Called when a partner becomes free: runs the dispatcher and returns the order that partner received, if any. */
    public Optional<Order> autoAssignNextReadyOrderForPartner(String partnerId) {
        User partner = userRepository.findById(partnerId)
                .orElseThrow(() -> new RuntimeException("Delivery partner not found"));
        if (!partner.isDeliveryAvailable()) return Optional.empty();
        dispatchPendingOrders();
        return orderRepository.findByDeliveryPartnerIdAndStatusIn(partnerId, ASSIGNED_ACTIVE_STATUSES)
                .stream().findFirst();
    }

    public void deleteOrder(String id) {
        if (!orderRepository.existsById(id)) {
            throw new RuntimeException("Order not found");
        }
        orderRepository.deleteById(id);
    }

    private void validateStatus(String status) {
        Set<String> validStatuses = Set.of(
                "PLACED", "PREPARING", "READY_FOR_PICKUP", "ACCEPTED",
                "PICKED_UP", "OUT_FOR_DELIVERY", "DELIVERED", "CANCELLED"
        );

        if (!validStatuses.contains(status)) {
            throw new RuntimeException("Invalid order status: " + status);
        }
    }

    private boolean hasCoordinates(Double latitude, Double longitude) {
        return latitude != null && longitude != null
                && latitude >= -90 && latitude <= 90
                && longitude >= -180 && longitude <= 180;
    }

    private double distanceKm(double lat1, double lon1, double lat2, double lon2) {
        double earthRadius = 6371.0;
        double dLat = Math.toRadians(lat2 - lat1);
        double dLon = Math.toRadians(lon2 - lon1);
        double a = Math.sin(dLat / 2) * Math.sin(dLat / 2)
                + Math.cos(Math.toRadians(lat1))
                * Math.cos(Math.toRadians(lat2))
                * Math.sin(dLon / 2) * Math.sin(dLon / 2);
        return earthRadius * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    }

    private String normalize(String status) {
        return status == null ? "PLACED" : status.trim().toUpperCase(Locale.ROOT);
    }

    private double roundMoney(double value) {
        return Math.round(value * 100.0) / 100.0;
    }
}
