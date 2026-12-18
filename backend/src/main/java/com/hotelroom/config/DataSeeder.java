package com.hotelroom.config;

import com.hotelroom.model.Role;
import com.hotelroom.model.Room;
import com.hotelroom.model.User;
import com.hotelroom.repository.RoomRepository;
import com.hotelroom.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DataSeeder implements CommandLineRunner {

    private final RoomRepository roomRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public DataSeeder(
            RoomRepository roomRepository,
            UserRepository userRepository,
            PasswordEncoder passwordEncoder
    ) {
        this.roomRepository = roomRepository;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        if (roomRepository.count() == 0) {
            roomRepository.save(new Room("Aurora", 1, 8));
            roomRepository.save(new Room("Summit", 2, 12));
            roomRepository.save(new Room("Harbor", 2, 6));
            roomRepository.save(new Room("Atlas", 3, 20));
        }

        if (!userRepository.existsByEmailIgnoreCase("admin@steins.hotel")) {
            User admin = new User();
            admin.setFullName("Steins Admin");
            admin.setEmail("admin@steins.hotel");
            admin.setPasswordHash(passwordEncoder.encode("admin123"));
            admin.setRole(Role.ADMIN);
            userRepository.save(admin);
        }

        if (!userRepository.existsByEmailIgnoreCase("guest@steins.hotel")) {
            User guest = new User();
            guest.setFullName("Demo Guest");
            guest.setEmail("guest@steins.hotel");
            guest.setPasswordHash(passwordEncoder.encode("guest123"));
            guest.setRole(Role.USER);
            userRepository.save(guest);
        }
    }
}
