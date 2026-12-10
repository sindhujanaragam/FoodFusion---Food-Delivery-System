package com.foodfusion.foodfusion.controller;

import com.foodfusion.foodfusion.model.User;
import com.foodfusion.foodfusion.service.UserService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
public class AuthController {

    private final UserService userService;

    public AuthController(UserService userService) {
        this.userService = userService;
    }

    // =========================
    // REGISTER
    // =========================

    @PostMapping("/register")
    public ResponseEntity<?> register(
            @RequestBody User user) {

        try {

            User savedUser =
                    userService.registerUser(user);

            return ResponseEntity.ok(savedUser);

        } catch (RuntimeException e) {

            return ResponseEntity
                    .badRequest()
                    .body(
                            Map.of(
                                    "message",
                                    e.getMessage()
                            )
                    );
        }
    }

    // =========================
    // LOGIN
    // =========================

    @PostMapping("/login")
    public ResponseEntity<?> login(
            @RequestBody Map<String, String> request) {

        try {

            String email = request.get("email");
            String password = request.get("password");

            User user =
                    userService.loginUser(
                            email,
                            password
                    );

            return ResponseEntity.ok(user);

        } catch (RuntimeException e) {

            return ResponseEntity
                    .badRequest()
                    .body(
                            Map.of(
                                    "message",
                                    e.getMessage()
                            )
                    );
        }
    }

    // =========================
    // GET ALL USERS
    // =========================

    @GetMapping("/users")
    public ResponseEntity<List<User>> getAllUsers() {

        return ResponseEntity.ok(
                userService.getAllUsers()
        );
    }

    // =========================
    // COUNT ALL USERS
    // =========================

    @GetMapping("/users/count")
    public ResponseEntity<?> countUsers() {

        long count = userService.countUsers();

        return ResponseEntity.ok(
                Map.of(
                        "count",
                        count
                )
        );
    }

    // =========================
    // COUNT USERS BY ROLE
    // =========================

    @GetMapping("/users/count/role/{role}")
    public ResponseEntity<?> countUsersByRole(
            @PathVariable("role") String role) {

        long count =
                userService.countUsersByRole(role);

        return ResponseEntity.ok(
                Map.of(
                        "role",
                        role.toUpperCase(),
                        "count",
                        count
                )
        );
    }

    // =========================
    // GET USERS BY ROLE
    // =========================

    @GetMapping("/users/role/{role}")
    public ResponseEntity<?> getUsersByRole(
            @PathVariable("role") String role) {

        try {

            return ResponseEntity.ok(
                    userService.getUsersByRole(role)
            );

        } catch (RuntimeException e) {

            return ResponseEntity
                    .badRequest()
                    .body(
                            Map.of(
                                    "message",
                                    e.getMessage()
                            )
                    );
        }
    }

    // =========================
    // GET USER BY ID
    // =========================

    @GetMapping("/users/id/{id}")
    public ResponseEntity<?> getUserById(
            @PathVariable("id") String id) {

        return userService
                .getUserById(id)
                .map(user ->
                        ResponseEntity.ok(user)
                )
                .orElseGet(() ->
                        ResponseEntity
                                .notFound()
                                .build()
                );
    }

    // =========================
    // UPDATE USER
    // =========================

    @PutMapping("/users/{id}")
    public ResponseEntity<?> updateUser(
            @PathVariable("id") String id,
            @RequestBody User user) {

        try {

            User updatedUser =
                    userService.updateUser(
                            id,
                            user
                    );

            return ResponseEntity.ok(
                    updatedUser
            );

        } catch (RuntimeException e) {

            return ResponseEntity
                    .badRequest()
                    .body(
                            Map.of(
                                    "message",
                                    e.getMessage()
                            )
                    );
        }
    }

    // =========================
    // DELETE USER
    // =========================

    @DeleteMapping("/users/{id}")
    public ResponseEntity<?> deleteUser(
            @PathVariable("id") String id) {

        try {

            userService.deleteUser(id);

            return ResponseEntity.ok(
                    Map.of(
                            "message",
                            "User deleted successfully"
                    )
            );

        } catch (RuntimeException e) {

            return ResponseEntity
                    .status(404)
                    .body(
                            Map.of(
                                    "message",
                                    e.getMessage()
                            )
                    );
        }
    }
}