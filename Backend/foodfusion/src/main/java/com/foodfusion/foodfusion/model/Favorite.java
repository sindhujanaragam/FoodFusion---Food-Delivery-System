package com.foodfusion.foodfusion.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;

@Document(collection = "favorites")
public class Favorite {

    @Id
    private String id;

    private String userId;
    private String foodItemId;
    private String foodName;
    private double price;
    private String image;
    private String restaurantId;
    private String restaurantName;
    private LocalDateTime addedDate;

    public Favorite() {
        this.addedDate = LocalDateTime.now();
    }

    public Favorite(String userId,
                    String foodItemId,
                    String foodName,
                    double price,
                    String image,
                    String restaurantId,
                    String restaurantName) {

        this.userId = userId;
        this.foodItemId = foodItemId;
        this.foodName = foodName;
        this.price = price;
        this.image = image;
        this.restaurantId = restaurantId;
        this.restaurantName = restaurantName;
        this.addedDate = LocalDateTime.now();
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getUserId() {
        return userId;
    }

    public void setUserId(String userId) {
        this.userId = userId;
    }

    public String getFoodItemId() {
        return foodItemId;
    }

    public void setFoodItemId(String foodItemId) {
        this.foodItemId = foodItemId;
    }

    public String getFoodName() {
        return foodName;
    }

    public void setFoodName(String foodName) {
        this.foodName = foodName;
    }

    public double getPrice() {
        return price;
    }

    public void setPrice(double price) {
        this.price = price;
    }

    public String getImage() {
        return image;
    }

    public void setImage(String image) {
        this.image = image;
    }

    public String getRestaurantId() {
        return restaurantId;
    }

    public void setRestaurantId(String restaurantId) {
        this.restaurantId = restaurantId;
    }

    public String getRestaurantName() {
        return restaurantName;
    }

    public void setRestaurantName(String restaurantName) {
        this.restaurantName = restaurantName;
    }

    public LocalDateTime getAddedDate() {
        return addedDate;
    }

    public void setAddedDate(LocalDateTime addedDate) {
        this.addedDate = addedDate;
    }
}