package com.foodfusion.foodfusion.repository;

import com.foodfusion.foodfusion.model.OrderItem;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface OrderItemRepository extends MongoRepository<OrderItem, String> {
}