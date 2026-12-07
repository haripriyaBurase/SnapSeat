
package com.example.snapseat.config;

import com.example.snapseat.user.User;
import com.example.snapseat.user.UserRepository;
import com.example.snapseat.user.UserRole;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class AdminAccountInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${snapseat.admin.email:}")
    private String adminEmail;

    @Value("${snapseat.admin.password:}")
    private String adminPassword;

    public AdminAccountInitializer(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {

        if (adminEmail.isBlank() || adminPassword.isBlank()) {
            System.out.println("Admin initialization skipped: credentials not configured.");
            return;
        }

        if (adminPassword.length() < 12) {
            throw new IllegalStateException(
                    "Admin password must contain at least 12 characters."
            );
        }

        if (userRepository.existsByEmail(adminEmail)) {
            System.out.println(
                    "Admin account already exists. No changes made."
            );
            return;
        }

        User admin = new User();
        admin.setUsername("SnapSeat Admin");
        admin.setEmail(adminEmail);
        admin.setPasswordHash(passwordEncoder.encode(adminPassword));
        admin.setRole(UserRole.ADMIN);

        userRepository.save(admin);

        System.out.println("Initial admin account created successfully.");
    }
}
