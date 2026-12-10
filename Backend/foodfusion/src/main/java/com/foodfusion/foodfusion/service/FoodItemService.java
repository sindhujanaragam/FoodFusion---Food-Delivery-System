package com.foodfusion.foodfusion.service;

import com.foodfusion.foodfusion.model.FoodItem;
import com.foodfusion.foodfusion.repository.FoodItemRepository;

import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class FoodItemService {

    private final FoodItemRepository foodItemRepository;

    public FoodItemService(FoodItemRepository foodItemRepository) {
        this.foodItemRepository = foodItemRepository;
    }

    // ==============================
    // GET ALL FOOD ITEMS
    // ==============================

    public List<FoodItem> getAllFoodItems() {
        return foodItemRepository.findAll();
    }

    // ==============================
    // GET FOOD ITEM BY ID
    // ==============================

    public Optional<FoodItem> getFoodItemById(String id) {
        return foodItemRepository.findById(id);
    }

    // ==============================
    // GET FOOD BY RESTAURANT
    // ==============================

    public List<FoodItem> getFoodByRestaurant(
            String restaurantId) {

        return foodItemRepository
                .findByRestaurantId(restaurantId);
    }

    // ==============================
    // CREATE FOOD ITEM
    // ==============================

    public FoodItem createFoodItem(FoodItem foodItem) {

        if (foodItem == null) {
            throw new RuntimeException(
                    "Food item data is required"
            );
        }

        if (foodItem.getName() == null ||
                foodItem.getName().isBlank()) {

            throw new RuntimeException(
                    "Food item name is required"
            );
        }

        if (foodItem.getPrice() < 0) {
            throw new RuntimeException(
                    "Food item price cannot be negative"
            );
        }

        if (foodItem.getCategory() == null ||
                foodItem.getCategory().isBlank()) {

            throw new RuntimeException(
                    "Food category is required"
            );
        }

        if (foodItem.getFoodType() == null ||
                foodItem.getFoodType().isBlank()) {

            foodItem.setFoodType("VEG");
        }

        return foodItemRepository.save(foodItem);
    }

    // ==============================
    // UPDATE FOOD ITEM
    // ==============================

    public FoodItem updateFoodItem(
            String id,
            FoodItem updatedFood) {

        Optional<FoodItem> existingOptional =
                foodItemRepository.findById(id);

        if (existingOptional.isEmpty()) {
            throw new RuntimeException(
                    "Food item not found"
            );
        }

        FoodItem existing =
                existingOptional.get();

        if (updatedFood.getName() != null &&
                !updatedFood.getName().isBlank()) {

            existing.setName(
                    updatedFood.getName()
            );
        }

        if (updatedFood.getDescription() != null) {
            existing.setDescription(
                    updatedFood.getDescription()
            );
        }

        if (updatedFood.getPrice() >= 0) {
            existing.setPrice(
                    updatedFood.getPrice()
            );
        }

        if (updatedFood.getCategory() != null &&
                !updatedFood.getCategory().isBlank()) {

            existing.setCategory(
                    updatedFood.getCategory()
            );
        }

        if (updatedFood.getImage() != null) {
            existing.setImage(
                    updatedFood.getImage()
            );
        }

        if (updatedFood.getFoodType() != null &&
                !updatedFood.getFoodType().isBlank()) {

            existing.setFoodType(
                    updatedFood.getFoodType()
            );
        }

        if (updatedFood.getRestaurantId() != null &&
                !updatedFood.getRestaurantId().isBlank()) {

            existing.setRestaurantId(
                    updatedFood.getRestaurantId()
            );
        }

        existing.setAvailable(
                updatedFood.isAvailable()
        );

        return foodItemRepository.save(existing);
    }

    // ==============================
    // DELETE FOOD ITEM
    // ==============================

    public void deleteFoodItem(String id) {

        if (!foodItemRepository.existsById(id)) {

            throw new RuntimeException(
                    "Food item not found"
            );
        }

        foodItemRepository.deleteById(id);
    }

    // ==============================
    // SEARCH AND FILTER FOOD
    // ==============================

    public List<FoodItem> searchFood(
            String name,
            String category,
            String foodType,
            String restaurantId,
            Double maxPrice,
            Boolean availableOnly) {

        List<FoodItem> foods;

        // Search by name
        if (name != null && !name.isBlank()) {

            if (Boolean.TRUE.equals(availableOnly)) {

                foods = foodItemRepository
                        .findByNameContainingIgnoreCaseAndAvailableTrue(
                                name
                        );

            } else {

                foods = foodItemRepository
                        .findByNameContainingIgnoreCase(
                                name
                        );
            }

        // Filter by restaurant
        } else if (restaurantId != null &&
                !restaurantId.isBlank()) {

            if (Boolean.TRUE.equals(availableOnly)) {

                foods = foodItemRepository
                        .findByRestaurantIdAndAvailableTrue(
                                restaurantId
                        );

            } else {

                foods = foodItemRepository
                        .findByRestaurantId(
                                restaurantId
                        );
            }

        // Filter by food type + category
        } else if (foodType != null &&
                !foodType.isBlank() &&
                category != null &&
                !category.isBlank() &&
                Boolean.TRUE.equals(availableOnly)) {

            foods = foodItemRepository
                    .findByFoodTypeAndCategoryAndAvailableTrue(
                            foodType,
                            category
                    );

        // Filter by food type
        } else if (foodType != null &&
                !foodType.isBlank()) {

            if (Boolean.TRUE.equals(availableOnly)) {

                foods = foodItemRepository
                        .findByFoodTypeAndAvailableTrue(
                                foodType
                        );

            } else {

                foods = foodItemRepository
                        .findByFoodType(
                                foodType
                        );
            }

        // Filter by category
        } else if (category != null &&
                !category.isBlank()) {

            if (Boolean.TRUE.equals(availableOnly)) {

                foods = foodItemRepository
                        .findByCategoryAndAvailableTrue(
                                category
                        );

            } else {

                foods = foodItemRepository
                        .findByCategory(
                                category
                        );
            }

        // No filter
        } else {

            if (Boolean.TRUE.equals(availableOnly)) {

                foods = foodItemRepository
                        .findByAvailableTrue();

            } else {

                foods = foodItemRepository
                        .findAll();
            }
        }

        // Maximum price filter
        if (maxPrice != null) {

            foods = foods.stream()
                    .filter(food ->
                            food.getPrice() <= maxPrice)
                    .toList();
        }

        return foods;
    }

    // ==============================
    // GET AVAILABLE FOOD
    // ==============================

    public List<FoodItem> getAvailableFood() {

        return foodItemRepository
                .findByAvailableTrue();
    }
}