package com.foodfusion.foodfusion.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Document(collection = "orders")
public class Order {

    @Id
    private String id;

    private String orderId;

    private String userId;

    private String customerName;
    private String phone;

    private String address;
    private String city;
    private String pincode;
    private String instructions;

    private String paymentMethod;
    private String paymentStatus = "PENDING";
    private String paymentReference;

    // Customer location and live delivery tracking
    private Double customerLatitude;
    private Double customerLongitude;
    private Double deliveryLatitude;
    private Double deliveryLongitude;
    private LocalDateTime deliveryLocationUpdatedAt;
    private boolean liveLocationSharing;
    // College presentation mode: simulated delivery tracking.
    private boolean demoTracking;
    private int demoProgress;

    // Multi-restaurant smart routing
    private List<String> cancelledRestaurantIds = new ArrayList<>();
    private List<String> cancelledRestaurantNames = new ArrayList<>();
    private double cancelledSubtotal;
    private double refundAmount;
    private String deliveryAssignmentNote;

    private double subtotal;
    private double deliveryFee;
    private double tax;
    private double discount;
    private double total;

    private String status;

    // Delivery tracking
    private String deliveryPartnerId;
    private String deliveryPartnerName;
    private LocalDateTime pickupTime;
    private LocalDateTime deliveredTime;

    private LocalDateTime orderDate;

    // Stamped on every status change; drives auto-dispatch timers.
    private LocalDateTime statusUpdatedAt;

    private List<OrderItem> items = new ArrayList<>();

    // Items excluded from the first smart-delivery group. These are retained so the
    // customer can place them as a separate subsequent order instead of losing them.
    private List<OrderItem> deferredItems = new ArrayList<>();

    public Order() {
        this.status = "PLACED";
        this.orderDate = LocalDateTime.now();
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getOrderId() {
        return orderId;
    }

    public void setOrderId(String orderId) {
        this.orderId = orderId;
    }

    public String getUserId() {
        return userId;
    }

    public void setUserId(String userId) {
        this.userId = userId;
    }

    public String getCustomerName() {
        return customerName;
    }

    public void setCustomerName(String customerName) {
        this.customerName = customerName;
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

    public String getInstructions() {
        return instructions;
    }

    public void setInstructions(String instructions) {
        this.instructions = instructions;
    }

    public String getPaymentMethod() {
        return paymentMethod;
    }

    public void setPaymentMethod(String paymentMethod) {
        this.paymentMethod = paymentMethod;
    }

    public String getPaymentStatus() {
        return paymentStatus;
    }

    public void setPaymentStatus(String paymentStatus) {
        this.paymentStatus = paymentStatus;
    }

    public String getPaymentReference() {
        return paymentReference;
    }

    public void setPaymentReference(String paymentReference) {
        this.paymentReference = paymentReference;
    }

    public Double getCustomerLatitude() {
        return customerLatitude;
    }

    public void setCustomerLatitude(Double customerLatitude) {
        this.customerLatitude = customerLatitude;
    }

    public Double getCustomerLongitude() {
        return customerLongitude;
    }

    public void setCustomerLongitude(Double customerLongitude) {
        this.customerLongitude = customerLongitude;
    }

    public Double getDeliveryLatitude() {
        return deliveryLatitude;
    }

    public void setDeliveryLatitude(Double deliveryLatitude) {
        this.deliveryLatitude = deliveryLatitude;
    }

    public Double getDeliveryLongitude() {
        return deliveryLongitude;
    }

    public void setDeliveryLongitude(Double deliveryLongitude) {
        this.deliveryLongitude = deliveryLongitude;
    }

    public LocalDateTime getDeliveryLocationUpdatedAt() {
        return deliveryLocationUpdatedAt;
    }

    public void setDeliveryLocationUpdatedAt(LocalDateTime deliveryLocationUpdatedAt) {
        this.deliveryLocationUpdatedAt = deliveryLocationUpdatedAt;
    }

    public boolean isLiveLocationSharing() {
        return liveLocationSharing;
    }

    public void setLiveLocationSharing(boolean liveLocationSharing) {
        this.liveLocationSharing = liveLocationSharing;
    }

    public boolean isDemoTracking() {
        return demoTracking;
    }

    public void setDemoTracking(boolean demoTracking) {
        this.demoTracking = demoTracking;
    }

    public int getDemoProgress() {
        return demoProgress;
    }

    public void setDemoProgress(int demoProgress) {
        this.demoProgress = Math.max(0, Math.min(100, demoProgress));
    }

    public List<String> getCancelledRestaurantIds() {
        return cancelledRestaurantIds;
    }

    public void setCancelledRestaurantIds(List<String> cancelledRestaurantIds) {
        this.cancelledRestaurantIds = cancelledRestaurantIds == null
                ? new ArrayList<>() : new ArrayList<>(cancelledRestaurantIds);
    }

    public List<String> getCancelledRestaurantNames() {
        return cancelledRestaurantNames;
    }

    public void setCancelledRestaurantNames(List<String> cancelledRestaurantNames) {
        this.cancelledRestaurantNames = cancelledRestaurantNames == null
                ? new ArrayList<>() : new ArrayList<>(cancelledRestaurantNames);
    }

    public double getCancelledSubtotal() {
        return cancelledSubtotal;
    }

    public void setCancelledSubtotal(double cancelledSubtotal) {
        this.cancelledSubtotal = cancelledSubtotal;
    }

    public double getRefundAmount() {
        return refundAmount;
    }

    public void setRefundAmount(double refundAmount) {
        this.refundAmount = refundAmount;
    }

    public String getDeliveryAssignmentNote() {
        return deliveryAssignmentNote;
    }

    public void setDeliveryAssignmentNote(String deliveryAssignmentNote) {
        this.deliveryAssignmentNote = deliveryAssignmentNote;
    }

    public double getSubtotal() {
        return subtotal;
    }

    public void setSubtotal(double subtotal) {
        this.subtotal = subtotal;
    }

    public double getDeliveryFee() {
        return deliveryFee;
    }

    public void setDeliveryFee(double deliveryFee) {
        this.deliveryFee = deliveryFee;
    }

    public double getTax() {
        return tax;
    }

    public void setTax(double tax) {
        this.tax = tax;
    }

    public double getDiscount() {
        return discount;
    }

    public void setDiscount(double discount) {
        this.discount = discount;
    }

    public double getTotal() {
        return total;
    }

    public void setTotal(double total) {
        this.total = total;
    }

    public String getDeliveryPartnerId() {
        return deliveryPartnerId;
    }

    public void setDeliveryPartnerId(String deliveryPartnerId) {
        this.deliveryPartnerId = deliveryPartnerId;
    }

    public String getDeliveryPartnerName() {
        return deliveryPartnerName;
    }

    public void setDeliveryPartnerName(String deliveryPartnerName) {
        this.deliveryPartnerName = deliveryPartnerName;
    }

    public LocalDateTime getPickupTime() {
        return pickupTime;
    }

    public void setPickupTime(LocalDateTime pickupTime) {
        this.pickupTime = pickupTime;
    }

    public LocalDateTime getDeliveredTime() {
        return deliveredTime;
    }

    public void setDeliveredTime(LocalDateTime deliveredTime) {
        this.deliveredTime = deliveredTime;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
        this.statusUpdatedAt = LocalDateTime.now();
    }

    public LocalDateTime getStatusUpdatedAt() {
        return statusUpdatedAt;
    }

    public void setStatusUpdatedAt(LocalDateTime statusUpdatedAt) {
        this.statusUpdatedAt = statusUpdatedAt;
    }

    public LocalDateTime getOrderDate() {
        return orderDate;
    }

    public void setOrderDate(LocalDateTime orderDate) {
        this.orderDate = orderDate;
    }

    public List<OrderItem> getItems() {
        return items;
    }

    public void setItems(List<OrderItem> items) {
        this.items = items;
    }

    public List<OrderItem> getDeferredItems() {
        return deferredItems;
    }

    public void setDeferredItems(List<OrderItem> deferredItems) {
        this.deferredItems = deferredItems == null ? new ArrayList<>() : deferredItems;
    }
}