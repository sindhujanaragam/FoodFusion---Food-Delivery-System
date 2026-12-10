package com.foodfusion.foodfusion.controller;

import com.foodfusion.foodfusion.model.Restaurant;
import com.foodfusion.foodfusion.service.RestaurantService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/restaurants")
@CrossOrigin(origins = "*")
public class RestaurantController {

    private final RestaurantService restaurantService;

    public RestaurantController(RestaurantService restaurantService) {
        this.restaurantService = restaurantService;
    }

    // ==============================
    // GET ALL RESTAURANTS
    // ==============================

    @GetMapping
    public ResponseEntity<List<Restaurant>> getAllRestaurants() {
        return ResponseEntity.ok(
                restaurantService.getAllRestaurants()
        );
    }

    // ==============================
    // SEARCH & FILTER RESTAURANTS
    // ==============================

    @GetMapping("/search")
    public ResponseEntity<?> searchRestaurants(
            @RequestParam(required = false) String name,
            @RequestParam(required = false) String cuisine,
            @RequestParam(required = false) Double minRating,
            @RequestParam(required = false) Boolean openOnly) {

        try {

            return ResponseEntity.ok(
                    restaurantService.searchRestaurants(
                            name,
                            cuisine,
                            minRating,
                            openOnly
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
    // GET RESTAURANT BY ID
    // ==============================

    @GetMapping("/{id}")
    public ResponseEntity<?> getRestaurantById(
            @PathVariable String id) {

        return restaurantService
                .getRestaurantById(id)
                .map(restaurant ->
                        ResponseEntity.ok(restaurant)
                )
                .orElseGet(() ->
                        ResponseEntity.notFound().build()
                );
    }

    // ==============================
    // CREATE RESTAURANT
    // ==============================

    @PostMapping
    public ResponseEntity<?> createRestaurant(
            @RequestBody Restaurant restaurant) {

        try {

            Restaurant createdRestaurant =
                    restaurantService.createRestaurant(restaurant);

            return ResponseEntity
                    .status(HttpStatus.CREATED)
                    .body(createdRestaurant);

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
    // UPDATE RESTAURANT
    // ==============================

    @PutMapping("/{id}")
    public ResponseEntity<?> updateRestaurant(
            @PathVariable String id,
            @RequestBody Restaurant restaurant) {

        try {

            Restaurant updatedRestaurant =
                    restaurantService.updateRestaurant(
                            id,
                            restaurant
                    );

            return ResponseEntity.ok(updatedRestaurant);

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
    // DELETE RESTAURANT
    // ==============================

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteRestaurant(
            @PathVariable String id) {

        try {

            restaurantService.deleteRestaurant(id);

            return ResponseEntity.ok(
                    Map.of(
                            "message",
                            "Restaurant deleted successfully"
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