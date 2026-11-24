package com.autonexa.config;

import com.autonexa.auth.model.Role;
import com.autonexa.auth.model.User;
import com.autonexa.auth.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class DemoUserSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public DemoUserSeeder(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        String encoded = passwordEncoder.encode("Admin@1234");
        List<SeedSpec> demos = List.of(
                new SeedSpec("System Admin", "admin@autonexa.lk", Role.ADMIN, "0771000001"),
                new SeedSpec("Nimal Perera", "customer@autonexa.lk", Role.CUSTOMER, "0771000002"),
                new SeedSpec("Kasun Silva", "tech@autonexa.lk", Role.SERVICE_TECHNICIAN, "0771000003"),
                new SeedSpec("Saman Kumara", "fuel@autonexa.lk", Role.FUEL_ATTENDANT, "0771000004"),
                new SeedSpec("Dilani Fernando", "accounts@autonexa.lk", Role.ACCOUNTS_OFFICER, "0771000005"),
                new SeedSpec("Tharindu Jayawardena", "crm@autonexa.lk", Role.CUSTOMER_RELATIONS_OFFICER, "0771000006")
        );

        for (SeedSpec spec : demos) {
            User user = userRepository.findByEmail(spec.email()).orElseGet(User::new);
            user.setFullName(spec.fullName());
            user.setEmail(spec.email());
            user.setPasswordHash(encoded);
            user.setRole(spec.role());
            user.setPhone(spec.phone());
            user.setActive(true);
            userRepository.save(user);
        }
    }

    private record SeedSpec(String fullName, String email, Role role, String phone) {}
}