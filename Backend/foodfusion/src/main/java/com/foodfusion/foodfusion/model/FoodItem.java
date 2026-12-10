package com.foodfusion.foodfusion.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "foodItems")
public class FoodItem {

    @Id
    private String id;

    private String name;
    private String description;
    private double price;
    private String category;
    private String image;
    private String foodType;
    private boolean available;

    private String restaurantId;

    public FoodItem() {
    }

    public FoodItem(String name, String description, double price,
                    String category, String image,
                    String foodType, boolean available,
                    String restaurantId) {

        this.name = name;
        this.description = description;
        this.price = price;
        this.category = category;
        this.image = image;
        this.foodType = foodType;
        this.available = available;
        this.restaurantId = restaurantId;
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public double getPrice() {
        return price;
    }

    public void setPrice(double price) {
        this.price = price;
    }

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    public String getImage() {
        return image;
    }

    public void setImage(String image) {
        this.image = image;
    }

    public String getFoodType() {
        return foodType;
    }

    public void setFoodType(String foodType) {
        this.foodType = foodType;
    }

    public boolean isAvailable() {
        return available;
    }

    public void setAvailable(boolean available) {
        this.available = available;
    }

    public String getRestaurantId() {
        return restaurantId;
    }

    public void setRestaurantId(String restaurantId) {
        this.restaurantId = restaurantId;
    }
}