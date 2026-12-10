package com.foodfusion.foodfusion.repository;

import com.foodfusion.foodfusion.model.Order;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface OrderRepository
        extends MongoRepository<Order, String> {

    Optional<Order> findByOrderId(String orderId);

    List<Order> findByUserIdOrderByOrderDateDesc(
            String userId
    );

    List<Order> findAllByOrderByOrderDateDesc();

    List<Order> findByStatusOrderByOrderDateDesc(
            String status
    );

    List<Order> findByDeliveryPartnerIdOrderByOrderDateDesc(
            String deliveryPartnerId
    );

    List<Order> findByStatusIn(Collection<String> statuses);

    List<Order> findByDeliveryPartnerIdAndStatusIn(
            String deliveryPartnerId, Collection<String> statuses
    );
}
