package com.hotelroom.config;

import com.hotelroom.model.Room;
import com.hotelroom.repository.RoomRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
public class DataSeeder implements CommandLineRunner {

    private final RoomRepository roomRepository;

    public DataSeeder(RoomRepository roomRepository) {
        this.roomRepository = roomRepository;
    }

    @Override
    public void run(String... args) {
        if (roomRepository.count() == 0) {
            roomRepository.save(new Room("Aurora", 1, 8));
            roomRepository.save(new Room("Summit", 2, 12));
            roomRepository.save(new Room("Harbor", 2, 6));
            roomRepository.save(new Room("Atlas", 3, 20));
        }
    }
}
