package com.foodfusion.foodfusion.controller;

import com.foodfusion.foodfusion.model.FoodItem;
import com.foodfusion.foodfusion.service.FoodDecisionService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/food-decision")
@CrossOrigin(origins = "*")
public class FoodDecisionController {

    private final FoodDecisionService foodDecisionService;

    public FoodDecisionController(
            FoodDecisionService foodDecisionService) {

        this.foodDecisionService = foodDecisionService;
    }

    // Random food recommendation
    @GetMapping("/random")
    public ResponseEntity<?> getRandomFood(

            @RequestParam(required = false)
            String foodType,

            @RequestParam(required = false)
            String category,

            @RequestParam(required = false)
            Double maxPrice) {

        try {

            FoodItem food =
                    foodDecisionService.getRandomFood(
                            foodType,
                            category,
                            maxPrice
                    );

            return ResponseEntity.ok(food);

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

    // Get all available foods
    @GetMapping("/available")
    public ResponseEntity<List<FoodItem>>
    getAvailableFoods() {

        return ResponseEntity.ok(
                foodDecisionService.getAvailableFoods()
        );
    }
}