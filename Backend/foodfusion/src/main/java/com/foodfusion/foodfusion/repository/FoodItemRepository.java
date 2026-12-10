package com.foodfusion.foodfusion.repository;

import com.foodfusion.foodfusion.model.FoodItem;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface FoodItemRepository
        extends MongoRepository<FoodItem, String> {

    // Get food items belonging to a restaurant
    List<FoodItem> findByRestaurantId(String restaurantId);

    // Search food by name
    List<FoodItem> findByNameContainingIgnoreCase(String name);

    // Search only available food by name
    List<FoodItem> findByNameContainingIgnoreCaseAndAvailableTrue(
            String name
    );

    // Filter by category
    List<FoodItem> findByCategory(String category);

    // Filter by available category
    List<FoodItem> findByCategoryAndAvailableTrue(
            String category
    );

    // Filter by food type
    List<FoodItem> findByFoodType(String foodType);

    // Filter by available food type
    List<FoodItem> findByFoodTypeAndAvailableTrue(
            String foodType
    );

    // Filter by restaurant and availability
    List<FoodItem> findByRestaurantIdAndAvailableTrue(
            String restaurantId
    );

    // Get all available food
    List<FoodItem> findByAvailableTrue();

    // Food type + category
    List<FoodItem> findByFoodTypeAndCategoryAndAvailableTrue(
            String foodType,
            String category
    );
}