package com.foodfusion.foodfusion.repository;

import com.foodfusion.foodfusion.model.Review;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface ReviewRepository
        extends MongoRepository<Review, String> {

    // Get all reviews for a food item
    List<Review> findByFoodItemIdOrderByReviewDateDesc(
            String foodItemId
    );

    // Get all reviews written by a user
    List<Review> findByUserIdOrderByReviewDateDesc(
            String userId
    );

    // Check whether user already reviewed a food item
    Optional<Review> findByUserIdAndFoodItemId(
            String userId,
            String foodItemId
    );

    // Check if review already exists
    boolean existsByUserIdAndFoodItemId(
            String userId,
            String foodItemId
    );

    // Get reviews for a restaurant
    List<Review> findByRestaurantIdOrderByReviewDateDesc(
            String restaurantId
    );

    // Get reviews having a particular rating
    List<Review> findByFoodItemIdAndRating(
            String foodItemId,
            int rating
    );

    // Delete a user's review for a food item
    void deleteByUserIdAndFoodItemId(
            String userId,
            String foodItemId
    );
}