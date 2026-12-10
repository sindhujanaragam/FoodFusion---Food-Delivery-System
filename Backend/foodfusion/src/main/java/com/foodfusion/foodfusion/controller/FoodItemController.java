package com.foodfusion.foodfusion.controller;

import com.foodfusion.foodfusion.model.FoodItem;
import com.foodfusion.foodfusion.service.FoodItemService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/food-items")
@CrossOrigin(origins = "*")
public class FoodItemController {

    private final FoodItemService foodItemService;

    public FoodItemController(FoodItemService foodItemService) {
        this.foodItemService = foodItemService;
    }

    // ==============================
    // GET ALL FOOD ITEMS
    // ==============================

    @GetMapping
    public ResponseEntity<List<FoodItem>> getAllFoodItems() {
        return ResponseEntity.ok(
                foodItemService.getAllFoodItems()
        );
    }

    // ==============================
    // SEARCH AND FILTER FOOD
    // ==============================

    @GetMapping("/search")
    public ResponseEntity<?> searchFood(
            @RequestParam(required = false) String name,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String foodType,
            @RequestParam(required = false) String restaurantId,
            @RequestParam(required = false) Double maxPrice,
            @RequestParam(required = false) Boolean availableOnly) {

        try {

            return ResponseEntity.ok(
                    foodItemService.searchFood(
                            name,
                            category,
                            foodType,
                            restaurantId,
                            maxPrice,
                            availableOnly
                    )
            );

        } catch (RuntimeException e) {

            return ResponseEntity.badRequest().body(
                    Map.of(
                            "message",
                            e.getMessage()
                    )
            );
        }
    }

    // ==============================
    // GET AVAILABLE FOOD
    // ==============================

    @GetMapping("/available")
    public ResponseEntity<List<FoodItem>> getAvailableFood() {

        return ResponseEntity.ok(
                foodItemService.getAvailableFood()
        );
    }

    // ==============================
    // GET FOOD BY RESTAURANT
    // ==============================

    @GetMapping("/restaurant/{restaurantId}")
    public ResponseEntity<List<FoodItem>> getFoodByRestaurant(
            @PathVariable String restaurantId) {

        return ResponseEntity.ok(
                foodItemService.getFoodByRestaurant(
                        restaurantId
                )
        );
    }

    // ==============================
    // GET FOOD ITEM BY ID
    // ==============================

    @GetMapping("/{id}")
    public ResponseEntity<?> getFoodItemById(
            @PathVariable String id) {

        return foodItemService
                .getFoodItemById(id)
                .map(foodItem ->
                        ResponseEntity.ok(foodItem)
                )
                .orElseGet(() ->
                        ResponseEntity.notFound().build()
                );
    }

    // ==============================
    // CREATE FOOD ITEM
    // ==============================

    @PostMapping
    public ResponseEntity<?> createFoodItem(
            @RequestBody FoodItem foodItem) {

        try {

            FoodItem createdFood =
                    foodItemService.createFoodItem(
                            foodItem
                    );

            return ResponseEntity
                    .status(HttpStatus.CREATED)
                    .body(createdFood);

        } catch (RuntimeException e) {

            return ResponseEntity
                    .badRequest()
                    .body(
                            Map.of(
                                    "message",
                                    e.getMessage()
                            )
                    );
        }
    }

    // ==============================
    // UPDATE FOOD ITEM
    // ==============================

    @PutMapping("/{id}")
    public ResponseEntity<?> updateFoodItem(
            @PathVariable String id,
            @RequestBody FoodItem foodItem) {

        try {

            FoodItem updatedFood =
                    foodItemService.updateFoodItem(
                            id,
                            foodItem
                    );

            return ResponseEntity.ok(updatedFood);

        } catch (RuntimeException e) {

            return ResponseEntity
                    .badRequest()
                    .body(
                            Map.of(
                                    "message",
                                    e.getMessage()
                            )
                    );
        }
    }

    // ==============================
    // DELETE FOOD ITEM
    // ==============================

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteFoodItem(
            @PathVariable String id) {

        try {

            foodItemService.deleteFoodItem(id);

            return ResponseEntity.ok(
                    Map.of(
                            "message",
                            "Food item deleted successfully"
                    )
            );

        } catch (RuntimeException e) {

            return ResponseEntity
                    .status(HttpStatus.NOT_FOUND)
                    .body(
                            Map.of(
                                    "message",
                                    e.getMessage()
                            )
                    );
        }
    }
}