package com.foodfusion.foodfusion.model;

public class OrderItem {

    private String foodItemId;
    private String foodName;
    private double price;
    private int quantity;
    private String image;

    private String restaurantId;
    private String restaurantName;

    public OrderItem() {
    }

    public OrderItem(
            String foodItemId,
            String foodName,
            double price,
            int quantity,
            String image,
            String restaurantId,
            String restaurantName) {

        this.foodItemId = foodItemId;
        this.foodName = foodName;
        this.price = price;
        this.quantity = quantity;
        this.image = image;
        this.restaurantId = restaurantId;
        this.restaurantName = restaurantName;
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

    public int getQuantity() {
        return quantity;
    }

    public void setQuantity(int quantity) {
        this.quantity = quantity;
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
}