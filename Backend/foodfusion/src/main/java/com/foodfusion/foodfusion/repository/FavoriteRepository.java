package com.foodfusion.foodfusion.repository;

import com.foodfusion.foodfusion.model.Favorite;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface FavoriteRepository
        extends MongoRepository<Favorite, String> {

    // Get all favorites of a user
    List<Favorite> findByUserId(String userId);

    // Check whether a food item is already favorited
    Optional<Favorite> findByUserIdAndFoodItemId(
            String userId,
            String foodItemId
    );

    // Check if favorite exists
    boolean existsByUserIdAndFoodItemId(
            String userId,
            String foodItemId
    );

    // Delete a particular favorite
    void deleteByUserIdAndFoodItemId(
            String userId,
            String foodItemId
    );

    // Delete all favorites of a user
    void deleteByUserId(String userId);
}