package com.foodfusion.foodfusion.service;

import com.foodfusion.foodfusion.model.Restaurant;
import com.foodfusion.foodfusion.repository.RestaurantRepository;

import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
public class RestaurantService {

    private final RestaurantRepository restaurantRepository;

    public RestaurantService(
            RestaurantRepository restaurantRepository) {

        this.restaurantRepository = restaurantRepository;
    }

    // =========================
    // GET ALL RESTAURANTS
    // =========================

    public List<Restaurant> getAllRestaurants() {

        return restaurantRepository.findAll();
    }

    // =========================
    // GET RESTAURANT BY ID
    // =========================

    public Optional<Restaurant> getRestaurantById(
            String id) {

        return restaurantRepository.findById(id);
    }

    // =========================
    // CREATE RESTAURANT
    // =========================

    public Restaurant createRestaurant(
            Restaurant restaurant) {

        if (restaurant == null) {
            throw new RuntimeException(
                    "Restaurant data is required"
            );
        }

        if (restaurant.getName() == null ||
                restaurant.getName().isBlank()) {

            throw new RuntimeException(
                    "Restaurant name is required"
            );
        }

        return restaurantRepository.save(restaurant);
    }

    // =========================
    // UPDATE RESTAURANT
    // =========================

    public Restaurant updateRestaurant(
            String id,
            Restaurant updatedRestaurant) {

        Optional<Restaurant> existingOptional =
                restaurantRepository.findById(id);

        if (existingOptional.isEmpty()) {

            throw new RuntimeException(
                    "Restaurant not found"
            );
        }

        Restaurant existing =
                existingOptional.get();

        if (updatedRestaurant.getName() != null &&
                !updatedRestaurant.getName().isBlank()) {

            existing.setName(
                    updatedRestaurant.getName()
            );
        }

        if (updatedRestaurant.getDescription() != null) {
            existing.setDescription(
                    updatedRestaurant.getDescription()
            );
        }

        if (updatedRestaurant.getCuisine() != null) {
            existing.setCuisine(
                    updatedRestaurant.getCuisine()
            );
        }

        if (updatedRestaurant.getRating() >= 0) {
            existing.setRating(
                    updatedRestaurant.getRating()
            );
        }

        if (updatedRestaurant.getDeliveryTime() != null) {
            existing.setDeliveryTime(
                    updatedRestaurant.getDeliveryTime()
            );
        }

        if (updatedRestaurant.getDeliveryFee() >= 0) {
            existing.setDeliveryFee(
                    updatedRestaurant.getDeliveryFee()
            );
        }

        if (updatedRestaurant.getImage() != null) {
            existing.setImage(
                    updatedRestaurant.getImage()
            );
        }

        if (updatedRestaurant.getLatitude() != null) {
            existing.setLatitude(updatedRestaurant.getLatitude());
        }

        if (updatedRestaurant.getLongitude() != null) {
            existing.setLongitude(updatedRestaurant.getLongitude());
        }

        existing.setOpen(
                updatedRestaurant.isOpen()
        );

        return restaurantRepository.save(existing);
    }

    // =========================
    // DELETE RESTAURANT
    // =========================

    public void deleteRestaurant(String id) {

        if (!restaurantRepository.existsById(id)) {

            throw new RuntimeException(
                    "Restaurant not found"
            );
        }

        restaurantRepository.deleteById(id);
    }

    // =========================
    // SEARCH RESTAURANTS
    // =========================

    public List<Restaurant> searchRestaurants(
            String name,
            String cuisine,
            Double minRating,
            Boolean openOnly) {

        List<Restaurant> restaurants;

        // Name + cuisine
        if (name != null &&
                !name.isBlank() &&
                cuisine != null &&
                !cuisine.isBlank()) {

            restaurants =
                    restaurantRepository
                            .findByNameContainingIgnoreCase(
                                    name
                            );

            restaurants = restaurants.stream()
                    .filter(r ->
                            r.getCuisine() != null &&
                            r.getCuisine()
                                    .equalsIgnoreCase(cuisine)
                    )
                    .toList();
        }

        // Only name
        else if (name != null &&
                !name.isBlank()) {

            if (Boolean.TRUE.equals(openOnly)) {

                restaurants =
                        restaurantRepository
                                .findByNameContainingIgnoreCaseAndOpenTrue(
                                        name
                                );

            } else {

                restaurants =
                        restaurantRepository
                                .findByNameContainingIgnoreCase(
                                        name
                                );
            }
        }

        // Only cuisine
        else if (cuisine != null &&
                !cuisine.isBlank()) {

            if (Boolean.TRUE.equals(openOnly)) {

                restaurants =
                        restaurantRepository
                                .findByCuisineIgnoreCaseAndOpenTrue(
                                        cuisine
                                );

            } else {

                restaurants =
                        restaurantRepository
                                .findByCuisineIgnoreCase(
                                        cuisine
                                );
            }
        }

        // Only open restaurants
        else if (Boolean.TRUE.equals(openOnly)) {

            restaurants =
                    restaurantRepository
                            .findByOpenTrue();
        }

        // No filters
        else {

            restaurants =
                    restaurantRepository.findAll();
        }

        // Apply minimum rating
        if (minRating != null) {

            restaurants = restaurants.stream()
                    .filter(r ->
                            r.getRating() >= minRating
                    )
                    .toList();
        }

        return restaurants;
    }
}