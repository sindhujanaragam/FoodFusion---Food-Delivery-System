package com.foodfusion.foodfusion.controller;

import com.foodfusion.foodfusion.model.Favorite;
import com.foodfusion.foodfusion.service.FavoriteService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/favorites")
@CrossOrigin(origins = "*")
public class FavoriteController {

    private final FavoriteService favoriteService;

    public FavoriteController(FavoriteService favoriteService) {
        this.favoriteService = favoriteService;
    }

    // ==============================
    // ADD FOOD TO FAVORITES
    // ==============================

    @PostMapping
    public ResponseEntity<?> addFavorite(
            @RequestBody Map<String, String> request) {

        try {
            String userId = request.get("userId");
            String foodItemId = request.get("foodItemId");

            Favorite favorite =
                    favoriteService.addFavorite(
                            userId,
                            foodItemId
                    );

            return ResponseEntity
                    .status(HttpStatus.CREATED)
                    .body(favorite);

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
    // GET ALL FAVORITES OF USER
    // ==============================

    @GetMapping("/user/{userId}")
    public ResponseEntity<?> getUserFavorites(
            @PathVariable String userId) {

        try {

            List<Favorite> favorites =
                    favoriteService.getUserFavorites(userId);

            return ResponseEntity.ok(favorites);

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
    // CHECK WHETHER FOOD IS FAVORITE
    // ==============================

    @GetMapping("/check/{userId}/{foodItemId}")
    public ResponseEntity<?> checkFavorite(
            @PathVariable String userId,
            @PathVariable String foodItemId) {

        try {

            boolean favorite =
                    favoriteService.isFavorite(
                            userId,
                            foodItemId
                    );

            return ResponseEntity.ok(
                    Map.of(
                            "userId", userId,
                            "foodItemId", foodItemId,
                            "favorite", favorite
                    )
            );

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
    // GET PARTICULAR FAVORITE
    // ==============================

    @GetMapping("/user/{userId}/food/{foodItemId}")
    public ResponseEntity<?> getFavorite(
            @PathVariable String userId,
            @PathVariable String foodItemId) {

        return favoriteService
                .getFavorite(userId, foodItemId)
                .map(favorite ->
                        ResponseEntity.ok(favorite)
                )
                .orElseGet(() ->
                        ResponseEntity.notFound().build()
                );
    }

    // ==============================
    // REMOVE PARTICULAR FAVORITE
    // ==============================

    @DeleteMapping("/user/{userId}/food/{foodItemId}")
    public ResponseEntity<?> removeFavorite(
            @PathVariable String userId,
            @PathVariable String foodItemId) {

        try {

            favoriteService.removeFavorite(
                    userId,
                    foodItemId
            );

            return ResponseEntity.ok(
                    Map.of(
                            "message",
                            "Favorite removed successfully"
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

    // ==============================
    // REMOVE ALL FAVORITES
    // ==============================

    @DeleteMapping("/user/{userId}")
    public ResponseEntity<?> removeAllFavorites(
            @PathVariable String userId) {

        try {

            favoriteService.removeAllFavorites(userId);

            return ResponseEntity.ok(
                    Map.of(
                            "message",
                            "All favorites removed successfully"
                    )
            );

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
}