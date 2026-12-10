package com.foodfusion.foodfusion.repository;

import com.foodfusion.foodfusion.model.Notification;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface NotificationRepository extends MongoRepository<Notification, String> {
    List<Notification> findByRecipientRoleOrderByCreatedAtDesc(String recipientRole);
    long countByRecipientRoleAndReadFalse(String recipientRole);
}
