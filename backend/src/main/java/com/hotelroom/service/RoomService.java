package com.hotelroom.service;

import com.hotelroom.exception.ApiException;
import com.hotelroom.model.Room;
import com.hotelroom.repository.BookingRepository;
import com.hotelroom.repository.RoomRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class RoomService {

    private final RoomRepository roomRepository;
    private final BookingRepository bookingRepository;

    public RoomService(RoomRepository roomRepository, BookingRepository bookingRepository) {
        this.roomRepository = roomRepository;
        this.bookingRepository = bookingRepository;
    }

    public List<Room> findAll() {
        return roomRepository.findAll();
    }

    public Room findById(Long id) {
        return roomRepository.findById(id)
                .orElseThrow(() -> new ApiException("Room not found", HttpStatus.NOT_FOUND));
    }

    @Transactional
    public Room create(Room room) {
        validateCapacity(room.getCapacity());
        if (roomRepository.existsByNameIgnoreCase(room.getName().trim())) {
            throw new ApiException("Room name must be unique", HttpStatus.CONFLICT);
        }
        room.setName(room.getName().trim());
        return roomRepository.save(room);
    }

    @Transactional
    public Room update(Long id, Room updates) {
        Room room = findById(id);
        validateCapacity(updates.getCapacity());
        String name = updates.getName().trim();
        if (roomRepository.existsByNameIgnoreCaseAndIdNot(name, id)) {
            throw new ApiException("Room name must be unique", HttpStatus.CONFLICT);
        }
        room.setName(name);
        room.setFloor(updates.getFloor());
        room.setCapacity(updates.getCapacity());
        return roomRepository.save(room);
    }

    @Transactional
    public void delete(Long id) {
        if (!roomRepository.existsById(id)) {
            throw new ApiException("Room not found", HttpStatus.NOT_FOUND);
        }
        if (bookingRepository.existsByRoomId(id)) {
            throw new ApiException(
                    "Cannot delete a room that has bookings",
                    HttpStatus.CONFLICT
            );
        }
        roomRepository.deleteById(id);
    }

    private void validateCapacity(Integer capacity) {
        if (capacity == null || capacity < 2 || capacity > 50) {
            throw new ApiException("Capacity must be between 2 and 50", HttpStatus.BAD_REQUEST);
        }
    }
}
