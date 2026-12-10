package com.foodfusion.foodfusion.service;

import com.foodfusion.foodfusion.model.FoodItem;
import com.foodfusion.foodfusion.repository.FoodItemRepository;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

@Service
public class FoodDecisionService {

    private final FoodItemRepository foodItemRepository;

    public FoodDecisionService(
            FoodItemRepository foodItemRepository) {

        this.foodItemRepository = foodItemRepository;
    }

    // Get a random food based on user preferences
    public FoodItem getRandomFood(
            String foodType,
            String category,
            Double maxPrice) {

        List<FoodItem> foods;

        // Both food type and category
        if (foodType != null &&
                !foodType.isBlank() &&
                category != null &&
                !category.isBlank()) {

            foods = foodItemRepository
                    .findByFoodTypeAndCategoryAndAvailableTrue(
                            foodType,
                            category
                    );

        }

        // Only food type
        else if (foodType != null &&
                !foodType.isBlank()) {

            foods = foodItemRepository
                    .findByFoodTypeAndAvailableTrue(
                            foodType
                    );

        }

        // Only category
        else if (category != null &&
                !category.isBlank()) {

            foods = foodItemRepository
                    .findByCategoryAndAvailableTrue(
                            category
                    );

        }

        // No filters
        else {

            foods = foodItemRepository
                    .findByAvailableTrue();
        }

        // Apply maximum price filter
        if (maxPrice != null) {

            foods = foods.stream()
                    .filter(food ->
                            food.getPrice() <= maxPrice
                    )
                    .toList();
        }

        if (foods.isEmpty()) {

            throw new RuntimeException(
                    "No food items match your preferences"
            );
        }

        // Shuffle the list
        List<FoodItem> shuffledFoods =
                new ArrayList<>(foods);

        Collections.shuffle(shuffledFoods);

        // Return one random food
        return shuffledFoods.get(0);
    }

    // Get all available foods
    public List<FoodItem> getAvailableFoods() {

        return foodItemRepository
                .findByAvailableTrue();
    }
}