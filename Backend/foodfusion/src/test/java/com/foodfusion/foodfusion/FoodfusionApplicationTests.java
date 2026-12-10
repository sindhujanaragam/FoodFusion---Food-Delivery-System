package com.foodfusion.foodfusion;

import com.foodfusion.foodfusion.model.User;
import com.foodfusion.foodfusion.model.FoodItem;
import com.foodfusion.foodfusion.model.Order;
import com.foodfusion.foodfusion.model.OrderItem;
import com.foodfusion.foodfusion.repository.FoodItemRepository;
import com.foodfusion.foodfusion.repository.OrderRepository;
import com.foodfusion.foodfusion.repository.UserRepository;
import com.foodfusion.foodfusion.service.OrderService;
import com.foodfusion.foodfusion.service.UserService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import tools.jackson.databind.ObjectMapper;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;

@SpringBootTest
class FoodfusionApplicationTests {

	@Autowired
	private ObjectMapper objectMapper;

	@Autowired
	private UserService userService;

	@Autowired
	private UserRepository userRepository;

	@Autowired
	private FoodItemRepository foodItemRepository;

	@Autowired
	private OrderRepository orderRepository;

	@Autowired
	private OrderService orderService;

	@Test
	void contextLoads() {
	}

	@Test
	void userPasswordIsAcceptedButNotSerialized() throws Exception {
		User user = objectMapper.readValue(
				"""
				{"name":"Test User","email":"test@example.com","password":"secret"}
				""",
				User.class
		);

		assertEquals("secret", user.getPassword());
		assertFalse(objectMapper.writeValueAsString(user).contains("password"));
	}

	@Test
	void registeredUserCanLogInWithDifferentEmailCase() {
		String email = "signup-" + java.util.UUID.randomUUID() + "@example.com";
		User user = new User(
				"Signup Test",
				email,
				"test-password",
				"1234567890",
				"Test address",
				"Test city",
				"12345",
				"USER"
		);

		try {
			User registeredUser = userService.registerUser(user);
			User loggedInUser = userService.loginUser(
					email.toUpperCase(java.util.Locale.ROOT),
					"test-password"
			);

			assertNotNull(registeredUser.getId());
			assertEquals(registeredUser.getId(), loggedInUser.getId());
		} finally {
			userRepository.findByEmailIgnoreCase(email)
					.ifPresent(userRepository::delete);
		}
	}

	@Test
	void adminCanSetAnySupportedOrderStatusDirectly() {
		FoodItem foodItem = foodItemRepository.findAll().stream()
				.findFirst()
				.orElseThrow();
		OrderItem orderItem = new OrderItem();
		orderItem.setFoodItemId(foodItem.getId());
		orderItem.setQuantity(1);

		Order order = new Order();
		order.setUserId("admin-status-test");
		order.setCustomerName("Status Test");
		order.setItems(java.util.List.of(orderItem));
		Order createdOrder = orderService.createOrder(order);

		try {
			for (String status : java.util.List.of(
					"OUT_FOR_DELIVERY",
					"DELIVERED",
					"PREPARING",
					"CANCELLED",
					"PLACED"
			)) {
				Order updatedOrder = orderService.updateOrderStatus(
						createdOrder.getId(),
						status
				);
				assertEquals(status, updatedOrder.getStatus());
			}
		} finally {
			if (createdOrder.getId() != null) {
				orderRepository.deleteById(createdOrder.getId());
			}
		}
	}

}
