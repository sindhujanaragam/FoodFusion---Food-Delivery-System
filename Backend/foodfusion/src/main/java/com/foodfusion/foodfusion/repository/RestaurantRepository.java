package com.foodfusion.foodfusion.repository;

import com.foodfusion.foodfusion.model.Restaurant;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface RestaurantRepository
        extends MongoRepository<Restaurant, String> {

    // Search restaurant by name
    List<Restaurant> findByNameContainingIgnoreCase(
            String name
    );

    // Filter by cuisine
    List<Restaurant> findByCuisineIgnoreCase(
            String cuisine
    );

    // Filter by minimum rating
    List<Restaurant> findByRatingGreaterThanEqual(
            double rating
    );

    // Get only open restaurants
    List<Restaurant> findByOpenTrue();

    // Search open restaurants by name
    List<Restaurant> findByNameContainingIgnoreCaseAndOpenTrue(
            String name
    );

    // Search by cuisine and open status
    List<Restaurant> findByCuisineIgnoreCaseAndOpenTrue(
            String cuisine
    );
}