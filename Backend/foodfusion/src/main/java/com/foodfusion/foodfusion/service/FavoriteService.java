package com.foodfusion.foodfusion.service;

import com.foodfusion.foodfusion.model.Favorite;
import com.foodfusion.foodfusion.model.FoodItem;
import com.foodfusion.foodfusion.model.Restaurant;
import com.foodfusion.foodfusion.repository.FavoriteRepository;
import com.foodfusion.foodfusion.repository.FoodItemRepository;
import com.foodfusion.foodfusion.repository.RestaurantRepository;

import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class FavoriteService {

    private final FavoriteRepository favoriteRepository;
    private final FoodItemRepository foodItemRepository;
    private final RestaurantRepository restaurantRepository;

    public FavoriteService(
            FavoriteRepository favoriteRepository,
            FoodItemRepository foodItemRepository,
            RestaurantRepository restaurantRepository) {

        this.favoriteRepository = favoriteRepository;
        this.foodItemRepository = foodItemRepository;
        this.restaurantRepository = restaurantRepository;
    }

    // ==============================
    // ADD FOOD TO FAVORITES
    // ==============================

    public Favorite addFavorite(
            String userId,
            String foodItemId) {

        if (userId == null || userId.isBlank()) {
            throw new RuntimeException(
                    "User ID is required"
            );
        }

        if (foodItemId == null || foodItemId.isBlank()) {
            throw new RuntimeException(
                    "Food item ID is required"
            );
        }

        // Prevent duplicate favorite
        if (favoriteRepository.existsByUserIdAndFoodItemId(
                userId,
                foodItemId)) {

            throw new RuntimeException(
                    "Food item is already in favorites"
            );
        }

        // Find food item
        Optional<FoodItem> foodOptional =
                foodItemRepository.findById(foodItemId);

        if (foodOptional.isEmpty()) {
            throw new RuntimeException(
                    "Food item not found"
            );
        }

        FoodItem food = foodOptional.get();

        // Create favorite
        Favorite favorite = new Favorite();

        favorite.setUserId(userId);
        favorite.setFoodItemId(food.getId());
        favorite.setFoodName(food.getName());
        favorite.setPrice(food.getPrice());
        favorite.setImage(food.getImage());
        favorite.setRestaurantId(food.getRestaurantId());

        // Find restaurant name
        if (food.getRestaurantId() != null &&
                !food.getRestaurantId().isBlank()) {

            Optional<Restaurant> restaurantOptional =
                    restaurantRepository.findById(
                            food.getRestaurantId()
                    );

            if (restaurantOptional.isPresent()) {

                favorite.setRestaurantName(
                        restaurantOptional
                                .get()
                                .getName()
                );
            }
        }

        return favoriteRepository.save(favorite);
    }

    // ==============================
    // GET USER FAVORITES
    // ==============================

    public List<Favorite> getUserFavorites(
            String userId) {

        if (userId == null || userId.isBlank()) {
            throw new RuntimeException(
                    "User ID is required"
            );
        }

        return favoriteRepository.findByUserId(userId);
    }

    // ==============================
    // CHECK FAVORITE
    // ==============================

    public boolean isFavorite(
            String userId,
            String foodItemId) {

        if (userId == null || userId.isBlank()) {
            throw new RuntimeException(
                    "User ID is required"
            );
        }

        if (foodItemId == null ||
                foodItemId.isBlank()) {

            throw new RuntimeException(
                    "Food item ID is required"
            );
        }

        return favoriteRepository
                .existsByUserIdAndFoodItemId(
                        userId,
                        foodItemId
                );
    }

    // ==============================
    // GET PARTICULAR FAVORITE
    // ==============================

    public Optional<Favorite> getFavorite(
            String userId,
            String foodItemId) {

        return favoriteRepository
                .findByUserIdAndFoodItemId(
                        userId,
                        foodItemId
                );
    }

    // ==============================
    // REMOVE FAVORITE
    // ==============================

    public void removeFavorite(
            String userId,
            String foodItemId) {

        if (!favoriteRepository
                .existsByUserIdAndFoodItemId(
                        userId,
                        foodItemId)) {

            throw new RuntimeException(
                    "Favorite not found"
            );
        }

        favoriteRepository
                .deleteByUserIdAndFoodItemId(
                        userId,
                        foodItemId
                );
    }

    // ==============================
    // REMOVE ALL FAVORITES
    // ==============================

    public void removeAllFavorites(
            String userId) {

        if (userId == null || userId.isBlank()) {
            throw new RuntimeException(
                    "User ID is required"
            );
        }

        favoriteRepository.deleteByUserId(userId);
    }
}