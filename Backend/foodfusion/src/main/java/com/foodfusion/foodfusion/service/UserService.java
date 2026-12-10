package com.foodfusion.foodfusion.service;

import com.foodfusion.foodfusion.model.User;
import com.foodfusion.foodfusion.repository.UserRepository;

import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Locale;
import java.util.Optional;

@Service
public class UserService {

    private final UserRepository userRepository;

    public UserService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    // REGISTER USER
    public User registerUser(User user) {

        if (user == null) {
            throw new RuntimeException(
                    "User data is required"
            );
        }

        if (user.getName() == null ||
                user.getName().isBlank()) {

            throw new RuntimeException(
                    "Name is required"
            );
        }

        if (user.getEmail() == null ||
                user.getEmail().isBlank()) {

            throw new RuntimeException(
                    "Email is required"
            );
        }

        user.setEmail(
                user.getEmail().trim().toLowerCase(Locale.ROOT)
        );

        if (user.getPassword() == null ||
                user.getPassword().isBlank()) {

            throw new RuntimeException(
                    "Password is required"
            );
        }

        // Check duplicate email
        if (userRepository.existsByEmailIgnoreCase(
                user.getEmail())) {

            throw new RuntimeException(
                    "Email already registered"
            );
        }

                user.setRole("USER");

        return userRepository.save(user);
    }

    // LOGIN
    public User loginUser(
            String email,
            String password) {

        if (email == null || email.isBlank() ||
                password == null || password.isBlank()) {
            throw new RuntimeException(
                    "Invalid email or password"
            );
        }

        Optional<User> userOptional =
                userRepository.findByEmailIgnoreCase(email.trim());

        if (userOptional.isEmpty()) {

            throw new RuntimeException(
                    "Invalid email or password"
            );
        }

        User user = userOptional.get();

        if (user.getPassword() == null ||
                !user.getPassword().equals(password)) {

            throw new RuntimeException(
                    "Invalid email or password"
            );
        }

        return user;
    }

    // GET ALL USERS
    public List<User> getAllUsers() {

        return userRepository.findAll();
    }

    // GET USER BY ID
    public Optional<User> getUserById(String id) {

        return userRepository.findById(id);
    }

    // GET USERS BY ROLE
    public List<User> getUsersByRole(String role) {

        if (role == null ||
                role.isBlank()) {

            throw new RuntimeException(
                    "Role is required"
            );
        }

        return userRepository.findByRole(
                role.toUpperCase()
        );
    }

    // UPDATE USER
    public User updateUser(
            String id,
            User updatedUser) {

        Optional<User> existingOptional =
                userRepository.findById(id);

        if (existingOptional.isEmpty()) {

            throw new RuntimeException(
                    "User not found"
            );
        }

        User existingUser =
                existingOptional.get();

        if (updatedUser.getName() != null &&
                !updatedUser.getName().isBlank()) {

            existingUser.setName(
                    updatedUser.getName()
            );
        }

        if (updatedUser.getEmail() != null &&
                !updatedUser.getEmail().isBlank() &&
                !updatedUser.getEmail().equals(
                        existingUser.getEmail())) {

            if (userRepository.existsByEmailIgnoreCase(
                    updatedUser.getEmail())) {

                throw new RuntimeException(
                        "Email already registered"
                );
            }

            existingUser.setEmail(
                    updatedUser.getEmail()
            );
        }

        if (updatedUser.getPassword() != null &&
                !updatedUser.getPassword().isBlank()) {

            existingUser.setPassword(
                    updatedUser.getPassword()
            );
        }

        if (updatedUser.getPhone() != null) {
            existingUser.setPhone(
                    updatedUser.getPhone()
            );
        }

        if (updatedUser.getAddress() != null) {
            existingUser.setAddress(
                    updatedUser.getAddress()
            );
        }

        if (updatedUser.getCity() != null) {
            existingUser.setCity(
                    updatedUser.getCity()
            );
        }

        if (updatedUser.getPincode() != null) {
            existingUser.setPincode(
                    updatedUser.getPincode()
            );
        }

        if (updatedUser.getRole() != null &&
                !updatedUser.getRole().isBlank()) {

            existingUser.setRole(
                    updatedUser.getRole().toUpperCase()
            );
        }

        return userRepository.save(existingUser);
    }

    // DELETE USER
    public void deleteUser(String id) {

        if (!userRepository.existsById(id)) {

            throw new RuntimeException(
                    "User not found"
            );
        }

        userRepository.deleteById(id);
    }

    // COUNT USERS
    public long countUsers() {

        return userRepository.count();
    }

    // COUNT USERS BY ROLE
    public long countUsersByRole(String role) {

        return userRepository.countByRole(
                role.toUpperCase()
        );
    }
}