package com.foodfusion.foodfusion.config;

import com.foodfusion.foodfusion.model.FoodItem;
import com.foodfusion.foodfusion.model.Restaurant;
import com.foodfusion.foodfusion.repository.FoodItemRepository;
import com.foodfusion.foodfusion.repository.RestaurantRepository;
import com.foodfusion.foodfusion.repository.UserRepository;
import com.foodfusion.foodfusion.model.User;
import com.foodfusion.foodfusion.model.Order;
import com.foodfusion.foodfusion.model.OrderItem;
import com.foodfusion.foodfusion.repository.OrderRepository;

import java.util.List;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class DataInitializer {

    @Bean
    CommandLineRunner initializeData(
            RestaurantRepository restaurantRepository,
            FoodItemRepository foodItemRepository,
            UserRepository userRepository,
            OrderRepository orderRepository) {

        return args -> {

                        // Preserve existing records while adding any missing sample shops.
            if (restaurantRepository.count() > 0) {
                                seedAdditionalRestaurants(restaurantRepository, foodItemRepository);
                                normalizePreferredDemoRestaurants(restaurantRepository, foodItemRepository, userRepository, orderRepository);
                                ensureDemoRestaurantLocations(restaurantRepository);
                                ensureDemoPartnerMappings(restaurantRepository, userRepository);
                                System.out.println("FoodFusion sample data is ready.");
                return;
            }

            // ==============================
            // RESTAURANT 1
            // ==============================

            Restaurant spiceGarden = new Restaurant(
                    "Spicy Garden",
                    "Authentic Indian food with delicious traditional flavors.",
                    "Indian",
                    4.5,
                    "25-30 min",
                    40,
                    "https://images.unsplash.com/photo-1585937421612-70a008356fbe",
                    true
            );

            spiceGarden = restaurantRepository.save(spiceGarden);

            // Food items for Spice Garden

            foodItemRepository.save(new FoodItem(
                    "Chicken Biryani",
                    "Aromatic basmati rice cooked with tender chicken and spices.",
                    220,
                    "Biryani",
                    "https://images.unsplash.com/photo-1563379091339-03246963d96c",
                    "NON-VEG",
                    true,
                    spiceGarden.getId()
            ));

            foodItemRepository.save(new FoodItem(
                    "Paneer Butter Masala",
                    "Soft paneer cooked in a rich creamy tomato gravy.",
                    180,
                    "Main Course",
                    "https://images.unsplash.com/photo-1631452180519-c014fe946bc7",
                    "VEG",
                    true,
                    spiceGarden.getId()
            ));

            foodItemRepository.save(new FoodItem(
                    "Veg Biryani",
                    "Flavorful basmati rice cooked with fresh vegetables and spices.",
                    160,
                    "Biryani",
                    "https://images.unsplash.com/photo-1589302168068-964664d93dc0",
                    "VEG",
                    true,
                    spiceGarden.getId()
            ));

            // ==============================
            // RESTAURANT 2
            // ==============================

            Restaurant pizzaPalace = new Restaurant(
                    "Pizza House",
                    "Freshly baked pizzas prepared with quality ingredients.",
                    "Italian",
                    4.3,
                    "30-35 min",
                    35,
                    "https://images.unsplash.com/photo-1579751626657-72bc17010498",
                    true
            );

            pizzaPalace = restaurantRepository.save(pizzaPalace);

            // Food items for Pizza Palace

            foodItemRepository.save(new FoodItem(
                    "Margherita Pizza",
                    "Classic pizza topped with tomato sauce, mozzarella and basil.",
                    250,
                    "Pizza",
                    "https://images.unsplash.com/photo-1574071318508-1cdbab80d002",
                    "VEG",
                    true,
                    pizzaPalace.getId()
            ));

            foodItemRepository.save(new FoodItem(
                    "Chicken Pizza",
                    "Delicious pizza topped with seasoned chicken and mozzarella.",
                    320,
                    "Pizza",
                    "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38",
                    "NON-VEG",
                    true,
                    pizzaPalace.getId()
            ));

            // ==============================
            // RESTAURANT 3
            // ==============================

            Restaurant burgerHouse = new Restaurant(
                    "Burger House",
                    "Juicy burgers and tasty fast-food favorites.",
                    "Fast Food",
                    4.4,
                    "20-25 min",
                    30,
                    "https://images.unsplash.com/photo-1568901346375-23c9450c58cd",
                    true
            );

            burgerHouse = restaurantRepository.save(burgerHouse);

            // Food items for Burger House

            foodItemRepository.save(new FoodItem(
                    "Classic Chicken Burger",
                    "Juicy chicken patty served with fresh vegetables and sauces.",
                    190,
                    "Burgers",
                    "https://images.unsplash.com/photo-1568901346375-23c9450c58cd",
                    "NON-VEG",
                    true,
                    burgerHouse.getId()
            ));

            foodItemRepository.save(new FoodItem(
                    "Veg Cheese Burger",
                    "Crispy vegetable patty with cheese, lettuce and sauces.",
                    150,
                    "Burgers",
                    "https://images.unsplash.com/photo-1520072959219-c595dc870360",
                    "VEG",
                    true,
                    burgerHouse.getId()
            ));

            seedAdditionalRestaurants(
                    restaurantRepository,
                    foodItemRepository
            );

            normalizePreferredDemoRestaurants(restaurantRepository, foodItemRepository, userRepository, orderRepository);
            ensureDemoRestaurantLocations(restaurantRepository);
            ensureDemoPartnerMappings(restaurantRepository, userRepository);

            System.out.println("======================================");
            System.out.println("FoodFusion sample data inserted!");
            System.out.println("Restaurants: 5");
            System.out.println("Food Items: 15");
            System.out.println("======================================");
        };
    }

    private static void seedAdditionalRestaurants(
            RestaurantRepository restaurantRepository,
            FoodItemRepository foodItemRepository) {

        Restaurant juiceJunction = saveRestaurantIfMissing(
                restaurantRepository,
                new Restaurant(
                        "Juice Junction",
                        "Fresh juices, fruit smoothies, and chilled shakes.",
                        "Juice Bar",
                        4.6,
                        "15-20 min",
                        20,
                        "https://images.unsplash.com/photo-1546173159-315724a31696",
                        true
                )
        );

        saveFoodItemIfMissing(foodItemRepository, new FoodItem(
                "Fresh Orange Juice",
                "Freshly pressed oranges served chilled.",
                90,
                "Fresh Juice",
                "https://images.unsplash.com/photo-1600271886742-f049cd451bba",
                "VEG",
                true,
                juiceJunction.getId()
        ));
        saveFoodItemIfMissing(foodItemRepository, new FoodItem(
                "Watermelon Juice",
                "Refreshing watermelon juice made to order.",
                80,
                "Fresh Juice",
                "https://images.unsplash.com/photo-1546173159-315724a31696",
                "VEG",
                true,
                juiceJunction.getId()
        ));
        saveFoodItemIfMissing(foodItemRepository, new FoodItem(
                "Mango Shake",
                "A creamy shake blended with ripe mangoes.",
                120,
                "Shakes",
                "https://images.unsplash.com/photo-1622597467836-f3285f2131b8",
                "VEG",
                true,
                juiceJunction.getId()
        ));
        saveFoodItemIfMissing(foodItemRepository, new FoodItem(
                "Mixed Fruit Smoothie",
                "A chilled blend of seasonal fruits.",
                150,
                "Smoothies",
                "https://images.unsplash.com/photo-1546173159-315724a31696",
                "VEG",
                true,
                juiceJunction.getId()
        ));

        Restaurant sweetCravings = saveRestaurantIfMissing(
                restaurantRepository,
                new Restaurant(
                        "Sweet Cravings Cakes & Sweets",
                        "Cakes, pastries, and classic Indian sweets for every occasion.",
                        "Desserts & Sweets",
                        4.7,
                        "20-25 min",
                        25,
                        "https://images.unsplash.com/photo-1578985545062-69928b1d9587",
                        true
                )
        );

        saveFoodItemIfMissing(foodItemRepository, new FoodItem(
                "Chocolate Truffle Cake",
                "Rich chocolate cake finished with smooth truffle frosting.",
                450,
                "Cakes",
                "https://images.unsplash.com/photo-1578985545062-69928b1d9587",
                "VEG",
                true,
                sweetCravings.getId()
        ));
        saveFoodItemIfMissing(foodItemRepository, new FoodItem(
                "Red Velvet Pastry",
                "Soft red velvet sponge layered with cream cheese frosting.",
                130,
                "Pastries",
                "https://images.unsplash.com/photo-1488477181946-6428a0291777",
                "VEG",
                true,
                sweetCravings.getId()
        ));
        saveFoodItemIfMissing(foodItemRepository, new FoodItem(
                "Gulab Jamun",
                "Warm milk dumplings soaked in cardamom sugar syrup.",
                90,
                "Indian Sweets",
                "https://images.unsplash.com/photo-1606313564200-e75d5e30476c",
                "VEG",
                true,
                sweetCravings.getId()
        ));
        saveFoodItemIfMissing(foodItemRepository, new FoodItem(
                "Kaju Katli",
                "Classic cashew sweets finished with a delicate silver leaf.",
                160,
                "Indian Sweets",
                "https://images.unsplash.com/photo-1488477181946-6428a0291777",
                "VEG",
                true,
                sweetCravings.getId()
        ));
    }

    private static void normalizePreferredDemoRestaurants(
            RestaurantRepository restaurantRepository,
            FoodItemRepository foodItemRepository,
            UserRepository userRepository,
            OrderRepository orderRepository) {
        // Rename legacy seed records in place so their IDs remain stable for food items,
        // orders, and partner mappings. If both old and new names exist, merge food-item
        // references and partner mappings into the canonical record before removing the duplicate.
        renameOrMergeRestaurant(restaurantRepository, foodItemRepository, userRepository, orderRepository, "Spice Garden", "Spicy Garden");
        renameOrMergeRestaurant(restaurantRepository, foodItemRepository, userRepository, orderRepository, "Pizza Palace", "Pizza House");
    }

    private static void renameOrMergeRestaurant(
            RestaurantRepository restaurantRepository,
            FoodItemRepository foodItemRepository,
            UserRepository userRepository,
            OrderRepository orderRepository,
            String legacyName,
            String canonicalName) {
        List<Restaurant> legacyMatches = restaurantRepository.findByNameContainingIgnoreCase(legacyName).stream()
                .filter(r -> r.getName() != null && r.getName().equalsIgnoreCase(legacyName))
                .toList();
        for (Restaurant legacy : legacyMatches) {
            Restaurant canonical = restaurantRepository.findByNameContainingIgnoreCase(canonicalName).stream()
                    .filter(r -> r.getName() != null && r.getName().equalsIgnoreCase(canonicalName))
                    .filter(r -> !r.getId().equals(legacy.getId()))
                    .findFirst().orElse(null);
            if (canonical == null) {
                legacy.setName(canonicalName);
                restaurantRepository.save(legacy);
                // Keep embedded historical order labels in sync while preserving the
                // restaurant ID so existing food and partner mappings remain valid.
                for (Order order : orderRepository.findAll()) {
                    boolean changed = false;
                    if (order.getItems() != null) {
                        for (OrderItem item : order.getItems()) {
                            if (legacy.getId().equals(item.getRestaurantId())) {
                                item.setRestaurantName(canonicalName);
                                changed = true;
                            }
                        }
                    }
                    if (order.getDeferredItems() != null) {
                        for (OrderItem item : order.getDeferredItems()) {
                            if (legacy.getId().equals(item.getRestaurantId())) {
                                item.setRestaurantName(canonicalName);
                                changed = true;
                            }
                        }
                    }
                    if (order.getCancelledRestaurantNames() != null) {
                        for (int i = 0; i < order.getCancelledRestaurantNames().size(); i++) {
                            if (legacyName.equalsIgnoreCase(order.getCancelledRestaurantNames().get(i))) {
                                order.getCancelledRestaurantNames().set(i, canonicalName);
                                changed = true;
                            }
                        }
                    }
                    if (changed) orderRepository.save(order);
                }
                continue;
            }
            for (FoodItem food : foodItemRepository.findByRestaurantId(legacy.getId())) {
                food.setRestaurantId(canonical.getId());
                foodItemRepository.save(food);
            }
            for (User partner : userRepository.findByRole("DELIVERY_PARTNER")) {
                List<String> mappings = partner.getMappedRestaurantIds() == null
                        ? new java.util.ArrayList<>() : new java.util.ArrayList<>(partner.getMappedRestaurantIds());
                if (mappings.removeIf(id -> legacy.getId().equals(id))) {
                    if (!mappings.contains(canonical.getId())) mappings.add(canonical.getId());
                    partner.setMappedRestaurantIds(mappings);
                    userRepository.save(partner);
                }
            }
            for (Order order : orderRepository.findAll()) {
                boolean changed = false;
                if (order.getItems() != null) {
                    for (OrderItem item : order.getItems()) {
                        if (legacy.getId().equals(item.getRestaurantId())) {
                            item.setRestaurantId(canonical.getId());
                            item.setRestaurantName(canonicalName);
                            changed = true;
                        }
                    }
                }
                if (order.getDeferredItems() != null) {
                    for (OrderItem item : order.getDeferredItems()) {
                        if (legacy.getId().equals(item.getRestaurantId())) {
                            item.setRestaurantId(canonical.getId());
                            item.setRestaurantName(canonicalName);
                            changed = true;
                        }
                    }
                }
                if (order.getCancelledRestaurantIds() != null && order.getCancelledRestaurantIds().removeIf(legacy.getId()::equals)) {
                    if (!order.getCancelledRestaurantIds().contains(canonical.getId())) order.getCancelledRestaurantIds().add(canonical.getId());
                    changed = true;
                }
                if (order.getCancelledRestaurantNames() != null) {
                    for (int i = 0; i < order.getCancelledRestaurantNames().size(); i++) {
                        if (legacyName.equalsIgnoreCase(order.getCancelledRestaurantNames().get(i))) {
                            order.getCancelledRestaurantNames().set(i, canonicalName);
                            changed = true;
                        }
                    }
                }
                if (changed) orderRepository.save(order);
            }
            restaurantRepository.delete(legacy);
        }
    }


    /**
     * Educational demo setup: ensure every delivery partner can cover the fixed
     * three-restaurant first delivery group. Preserve any other restaurant mappings.
     * This repairs existing MongoDB partner records on application startup too.
     */
    private static void ensureDemoPartnerMappings(
            RestaurantRepository restaurantRepository,
            UserRepository userRepository) {
        java.util.Set<String> demoRestaurantIds = restaurantRepository.findAll().stream()
                .filter(r -> r.getName() != null)
                .filter(r -> {
                    String name = r.getName().trim().toLowerCase(java.util.Locale.ROOT);
                    return name.equals("spicy garden") || name.equals("spice garden")
                            || name.equals("pizza house") || name.equals("pizza palace")
                            || name.equals("burger house");
                })
                .map(Restaurant::getId)
                .filter(id -> id != null && !id.isBlank())
                .collect(java.util.stream.Collectors.toSet());

        if (demoRestaurantIds.size() < 3) {
            System.out.println("FoodFusion demo partner mapping skipped: one or more demo restaurants are missing.");
            return;
        }

        for (User partner : userRepository.findByRole("DELIVERY_PARTNER")) {
            java.util.List<String> mappings = partner.getMappedRestaurantIds() == null
                    ? new java.util.ArrayList<>()
                    : new java.util.ArrayList<>(partner.getMappedRestaurantIds());
            boolean changed = mappings.addAll(demoRestaurantIds.stream()
                    .filter(id -> !mappings.contains(id))
                    .toList());
            if (changed) {
                partner.setMappedRestaurantIds(mappings);
                userRepository.save(partner);
            }
        }
    }

    private static void ensureDemoRestaurantLocations(
            RestaurantRepository restaurantRepository) {

        // Demo coordinates around one delivery zone. Admins can edit these
        // from Manage Restaurants for their actual restaurant locations.
        restaurantRepository.findAll().forEach(restaurant -> {
            String name = restaurant.getName() == null
                    ? ""
                    : restaurant.getName().trim().toLowerCase(java.util.Locale.ROOT);

            // The three examiner-demo restaurants always use stable nearby coordinates.
            // This is simulated demo data and does not request device GPS.
            if (name.equals("spicy garden") || name.equals("spice garden")) {
                restaurant.setLatitude(17.3850);
                restaurant.setLongitude(78.4867);
            } else if (name.equals("pizza house") || name.equals("pizza palace")) {
                restaurant.setLatitude(17.3950);
                restaurant.setLongitude(78.4960);
            } else if (name.equals("burger house")) {
                restaurant.setLatitude(17.3750);
                restaurant.setLongitude(78.4760);
            } else if (restaurant.getLatitude() != null && restaurant.getLongitude() != null) {
                return;
            } else if (name.contains("juice junction")) {
                restaurant.setLatitude(17.4550);
                restaurant.setLongitude(78.5600);
            } else if (name.contains("sweet cravings")) {
                restaurant.setLatitude(17.3200);
                restaurant.setLongitude(78.4200);
            } else {
                // Leave unknown/custom restaurants unchanged until the admin
                // enters their real coordinates.
                return;
            }

            restaurantRepository.save(restaurant);
        });
    }

    private static Restaurant saveRestaurantIfMissing(
            RestaurantRepository restaurantRepository,
            Restaurant restaurant) {

        return restaurantRepository
                .findByNameContainingIgnoreCase(restaurant.getName())
                .stream()
                .filter(existing -> restaurant.getName().equalsIgnoreCase(existing.getName()))
                .findFirst()
                .orElseGet(() -> restaurantRepository.save(restaurant));
    }

    private static void saveFoodItemIfMissing(
            FoodItemRepository foodItemRepository,
            FoodItem foodItem) {

        boolean alreadyExists = foodItemRepository
                .findByRestaurantId(foodItem.getRestaurantId())
                .stream()
                .anyMatch(existing -> foodItem.getName().equalsIgnoreCase(existing.getName()));

        if (!alreadyExists) {
            foodItemRepository.save(foodItem);
        }
    }
}