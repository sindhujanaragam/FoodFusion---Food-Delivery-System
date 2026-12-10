package com.foodfusion.foodfusion.controller;

import com.foodfusion.foodfusion.model.Review;
import com.foodfusion.foodfusion.service.ReviewService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/reviews")
@CrossOrigin(origins = "*")
public class ReviewController {

    private final ReviewService reviewService;

    public ReviewController(ReviewService reviewService) {
        this.reviewService = reviewService;
    }

    // ==============================
    // ADD REVIEW
    // ==============================

    @PostMapping
    public ResponseEntity<?> addReview(
            @RequestBody Map<String, Object> request) {

        try {
            String userId =
                    (String) request.get("userId");

            String foodItemId =
                    (String) request.get("foodItemId");

            Integer rating =
                    (Integer) request.get("rating");

            String comment =
                    (String) request.get("comment");

            if (rating == null) {
                throw new RuntimeException(
                        "Rating is required"
                );
            }

            Review review =
                    reviewService.addReview(
                            userId,
                            foodItemId,
                            rating,
                            comment
                    );

            return ResponseEntity
                    .status(HttpStatus.CREATED)
                    .body(review);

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
    // GET FOOD REVIEWS
    // ==============================

    @GetMapping("/food/{foodItemId}")
    public ResponseEntity<?> getFoodReviews(
            @PathVariable String foodItemId) {

        try {

            List<Review> reviews =
                    reviewService.getFoodReviews(
                            foodItemId
                    );

            return ResponseEntity.ok(reviews);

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
    // GET RESTAURANT REVIEWS
    // ==============================

    @GetMapping("/restaurant/{restaurantId}")
    public ResponseEntity<?> getRestaurantReviews(
            @PathVariable String restaurantId) {

        try {

            List<Review> reviews =
                    reviewService.getRestaurantReviews(
                            restaurantId
                    );

            return ResponseEntity.ok(reviews);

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
    // GET USER REVIEWS
    // ==============================

    @GetMapping("/user/{userId}")
    public ResponseEntity<?> getUserReviews(
            @PathVariable String userId) {

        try {

            List<Review> reviews =
                    reviewService.getUserReviews(
                            userId
                    );

            return ResponseEntity.ok(reviews);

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
    // GET PARTICULAR USER REVIEW
    // ==============================

    @GetMapping("/user/{userId}/food/{foodItemId}")
    public ResponseEntity<?> getReview(
            @PathVariable String userId,
            @PathVariable String foodItemId) {

        return reviewService
                .getReview(userId, foodItemId)
                .map(review ->
                        ResponseEntity.ok(review)
                )
                .orElseGet(() ->
                        ResponseEntity.notFound().build()
                );
    }

    // ==============================
    // GET AVERAGE RATING
    // ==============================

    @GetMapping("/food/{foodItemId}/average")
    public ResponseEntity<?> getAverageRating(
            @PathVariable String foodItemId) {

        try {

            double average =
                    reviewService.getAverageRating(
                            foodItemId
                    );

            return ResponseEntity.ok(
                    Map.of(
                            "foodItemId",
                            foodItemId,
                            "averageRating",
                            average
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
    // GET RATING SUMMARY
    // ==============================

    @GetMapping("/food/{foodItemId}/summary")
    public ResponseEntity<?> getRatingSummary(
            @PathVariable String foodItemId) {

        try {

            return ResponseEntity.ok(
                    reviewService.getRatingSummary(
                            foodItemId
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
    // UPDATE REVIEW
    // ==============================

    @PutMapping("/user/{userId}/food/{foodItemId}")
    public ResponseEntity<?> updateReview(
            @PathVariable String userId,
            @PathVariable String foodItemId,
            @RequestBody Map<String, Object> request) {

        try {

            Integer rating =
                    (Integer) request.get("rating");

            String comment =
                    (String) request.get("comment");

            if (rating == null) {
                throw new RuntimeException(
                        "Rating is required"
                );
            }

            Review updatedReview =
                    reviewService.updateReview(
                            userId,
                            foodItemId,
                            rating,
                            comment
                    );

            return ResponseEntity.ok(updatedReview);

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
    // DELETE REVIEW
    // ==============================

    @DeleteMapping("/user/{userId}/food/{foodItemId}")
    public ResponseEntity<?> deleteReview(
            @PathVariable String userId,
            @PathVariable String foodItemId) {

        try {

            reviewService.deleteReview(
                    userId,
                    foodItemId
            );

            return ResponseEntity.ok(
                    Map.of(
                            "message",
                            "Review deleted successfully"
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