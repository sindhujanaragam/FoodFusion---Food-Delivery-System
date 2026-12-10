package com.foodfusion.foodfusion.service;

import com.foodfusion.foodfusion.model.FoodItem;
import com.foodfusion.foodfusion.model.Restaurant;
import com.foodfusion.foodfusion.model.Review;
import com.foodfusion.foodfusion.model.User;
import com.foodfusion.foodfusion.repository.FoodItemRepository;
import com.foodfusion.foodfusion.repository.RestaurantRepository;
import com.foodfusion.foodfusion.repository.ReviewRepository;
import com.foodfusion.foodfusion.repository.UserRepository;

import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final FoodItemRepository foodItemRepository;
    private final RestaurantRepository restaurantRepository;
    private final UserRepository userRepository;

    public ReviewService(
            ReviewRepository reviewRepository,
            FoodItemRepository foodItemRepository,
            RestaurantRepository restaurantRepository,
            UserRepository userRepository) {

        this.reviewRepository = reviewRepository;
        this.foodItemRepository = foodItemRepository;
        this.restaurantRepository = restaurantRepository;
        this.userRepository = userRepository;
    }

    // ==============================
    // ADD REVIEW
    // ==============================

    public Review addReview(
            String userId,
            String foodItemId,
            int rating,
            String comment) {

        // Validate user ID
        if (userId == null || userId.isBlank()) {
            throw new RuntimeException(
                    "User ID is required"
            );
        }

        // Validate food item ID
        if (foodItemId == null || foodItemId.isBlank()) {
            throw new RuntimeException(
                    "Food item ID is required"
            );
        }

        // Validate rating
        if (rating < 1 || rating > 5) {
            throw new RuntimeException(
                    "Rating must be between 1 and 5"
            );
        }

        // Validate comment
        if (comment == null || comment.isBlank()) {
            throw new RuntimeException(
                    "Review comment is required"
            );
        }

        // Check user
        Optional<User> userOptional =
                userRepository.findById(userId);

        if (userOptional.isEmpty()) {
            throw new RuntimeException(
                    "User not found"
            );
        }

        // Prevent duplicate review
        if (reviewRepository.existsByUserIdAndFoodItemId(
                userId,
                foodItemId)) {

            throw new RuntimeException(
                    "You have already reviewed this food item"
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

        // Create review
        Review review = new Review();

        review.setUserId(userId);

        review.setUserName(
                userOptional.get().getName()
        );

        review.setFoodItemId(
                food.getId()
        );

        review.setFoodName(
                food.getName()
        );

        review.setRating(rating);

        review.setComment(
                comment.trim()
        );

        review.setRestaurantId(
                food.getRestaurantId()
        );

        // Find restaurant name
        if (food.getRestaurantId() != null &&
                !food.getRestaurantId().isBlank()) {

            Optional<Restaurant> restaurantOptional =
                    restaurantRepository.findById(
                            food.getRestaurantId()
                    );

            if (restaurantOptional.isPresent()) {

                review.setRestaurantName(
                        restaurantOptional
                                .get()
                                .getName()
                );
            }
        }

        return reviewRepository.save(review);
    }

    // ==============================
    // GET REVIEWS FOR FOOD
    // ==============================

    public List<Review> getFoodReviews(
            String foodItemId) {

        if (foodItemId == null ||
                foodItemId.isBlank()) {

            throw new RuntimeException(
                    "Food item ID is required"
            );
        }

        return reviewRepository
                .findByFoodItemIdOrderByReviewDateDesc(
                        foodItemId
                );
    }

    // ==============================
    // GET REVIEWS FOR RESTAURANT
    // ==============================

    public List<Review> getRestaurantReviews(
            String restaurantId) {

        if (restaurantId == null ||
                restaurantId.isBlank()) {

            throw new RuntimeException(
                    "Restaurant ID is required"
            );
        }

        return reviewRepository
                .findByRestaurantIdOrderByReviewDateDesc(
                        restaurantId
                );
    }

    // ==============================
    // GET USER REVIEWS
    // ==============================

    public List<Review> getUserReviews(
            String userId) {

        if (userId == null ||
                userId.isBlank()) {

            throw new RuntimeException(
                    "User ID is required"
            );
        }

        return reviewRepository
                .findByUserIdOrderByReviewDateDesc(
                        userId
                );
    }

    // ==============================
    // GET PARTICULAR REVIEW
    // ==============================

    public Optional<Review> getReview(
            String userId,
            String foodItemId) {

        return reviewRepository
                .findByUserIdAndFoodItemId(
                        userId,
                        foodItemId
                );
    }

    // ==============================
    // UPDATE REVIEW
    // ==============================

    public Review updateReview(
            String userId,
            String foodItemId,
            int rating,
            String comment) {

        if (rating < 1 || rating > 5) {
            throw new RuntimeException(
                    "Rating must be between 1 and 5"
            );
        }

        if (comment == null || comment.isBlank()) {
            throw new RuntimeException(
                    "Review comment is required"
            );
        }

        Optional<Review> reviewOptional =
                reviewRepository.findByUserIdAndFoodItemId(
                        userId,
                        foodItemId
                );

        if (reviewOptional.isEmpty()) {
            throw new RuntimeException(
                    "Review not found"
            );
        }

        Review review = reviewOptional.get();

        review.setRating(rating);
        review.setComment(comment.trim());

        return reviewRepository.save(review);
    }

    // ==============================
    // DELETE REVIEW
    // ==============================

    public void deleteReview(
            String userId,
            String foodItemId) {

        if (!reviewRepository
                .existsByUserIdAndFoodItemId(
                        userId,
                        foodItemId)) {

            throw new RuntimeException(
                    "Review not found"
            );
        }

        reviewRepository.deleteByUserIdAndFoodItemId(
                userId,
                foodItemId
        );
    }

    // ==============================
    // GET AVERAGE RATING
    // ==============================

    public double getAverageRating(
            String foodItemId) {

        List<Review> reviews =
                reviewRepository
                        .findByFoodItemIdOrderByReviewDateDesc(
                                foodItemId
                        );

        if (reviews.isEmpty()) {
            return 0.0;
        }

        double total = 0;

        for (Review review : reviews) {
            total += review.getRating();
        }

        double average =
                total / reviews.size();

        return Math.round(average * 10.0) / 10.0;
    }

    // ==============================
    // GET RATING SUMMARY
    // ==============================

    public java.util.Map<String, Object> getRatingSummary(
            String foodItemId) {

        List<Review> reviews =
                reviewRepository
                        .findByFoodItemIdOrderByReviewDateDesc(
                                foodItemId
                        );

        int oneStar = 0;
        int twoStar = 0;
        int threeStar = 0;
        int fourStar = 0;
        int fiveStar = 0;

        for (Review review : reviews) {

            switch (review.getRating()) {

                case 1:
                    oneStar++;
                    break;

                case 2:
                    twoStar++;
                    break;

                case 3:
                    threeStar++;
                    break;

                case 4:
                    fourStar++;
                    break;

                case 5:
                    fiveStar++;
                    break;

                default:
                    break;
            }
        }

        return java.util.Map.of(
                "foodItemId", foodItemId,
                "averageRating", getAverageRating(foodItemId),
                "totalReviews", reviews.size(),
                "oneStar", oneStar,
                "twoStar", twoStar,
                "threeStar", threeStar,
                "fourStar", fourStar,
                "fiveStar", fiveStar
        );
    }
}