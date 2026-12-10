package com.foodfusion.foodfusion.model;

import com.fasterxml.jackson.annotation.JsonProperty;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.util.ArrayList;
import java.util.List;

@Document(collection = "users")
public class User {

    @Id
    private String id;

    private String name;
    private String email;

    @JsonProperty(access = JsonProperty.Access.WRITE_ONLY)
    private String password;
    private String phone;
    private String address;
    private String city;
    private String pincode;
    private String role;

    // Delivery partner fields
    private String vehicleType;
    private String vehicleNumber;
    private boolean deliveryAvailable = true;
    private Double deliveryLatitude;
    private Double deliveryLongitude;
    private java.time.LocalDateTime deliveryLocationUpdatedAt;
    private List<String> mappedRestaurantIds = new ArrayList<>();

    public User() {
    }

    public User(String name, String email, String password,
                String phone, String address, String city,
                String pincode, String role) {

        this.name = name;
        this.email = email;
        this.password = password;
        this.phone = phone;
        this.address = address;
        this.city = city;
        this.pincode = pincode;
        this.role = role;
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

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
    }

    public String getPhone() {
        return phone;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }

    public String getAddress() {
        return address;
    }

    public void setAddress(String address) {
        this.address = address;
    }

    public String getCity() {
        return city;
    }

    public void setCity(String city) {
        this.city = city;
    }

    public String getPincode() {
        return pincode;
    }

    public void setPincode(String pincode) {
        this.pincode = pincode;
    }

    public String getVehicleType() {
        return vehicleType;
    }

    public void setVehicleType(String vehicleType) {
        this.vehicleType = vehicleType;
    }

    public String getVehicleNumber() {
        return vehicleNumber;
    }

    public void setVehicleNumber(String vehicleNumber) {
        this.vehicleNumber = vehicleNumber;
    }

    public boolean isDeliveryAvailable() {
        return deliveryAvailable;
    }

    public void setDeliveryAvailable(boolean deliveryAvailable) {
        this.deliveryAvailable = deliveryAvailable;
    }

    public Double getDeliveryLatitude() { return deliveryLatitude; }
    public void setDeliveryLatitude(Double deliveryLatitude) { this.deliveryLatitude = deliveryLatitude; }

    public Double getDeliveryLongitude() { return deliveryLongitude; }
    public void setDeliveryLongitude(Double deliveryLongitude) { this.deliveryLongitude = deliveryLongitude; }

    public java.time.LocalDateTime getDeliveryLocationUpdatedAt() { return deliveryLocationUpdatedAt; }
    public void setDeliveryLocationUpdatedAt(java.time.LocalDateTime deliveryLocationUpdatedAt) { this.deliveryLocationUpdatedAt = deliveryLocationUpdatedAt; }

    public List<String> getMappedRestaurantIds() {
        return mappedRestaurantIds;
    }

    public void setMappedRestaurantIds(List<String> mappedRestaurantIds) {
        this.mappedRestaurantIds = mappedRestaurantIds == null
                ? new ArrayList<>()
                : new ArrayList<>(mappedRestaurantIds);
    }

    public String getRole() {
        return role;
    }

    public void setRole(String role) {
        this.role = role;
    }
}