package com.hotelroom.service;

import com.hotelroom.dto.BookingRequest;
import com.hotelroom.dto.BookingResponse;
import com.hotelroom.dto.DayScheduleResponse;
import com.hotelroom.exception.ApiException;
import com.hotelroom.model.Booking;
import com.hotelroom.model.Room;
import com.hotelroom.repository.BookingRepository;
import com.hotelroom.repository.RoomRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;

@Service
public class BookingService {

    private final BookingRepository bookingRepository;
    private final RoomRepository roomRepository;

    public BookingService(BookingRepository bookingRepository, RoomRepository roomRepository) {
        this.bookingRepository = bookingRepository;
        this.roomRepository = roomRepository;
    }

    @Transactional
    public BookingResponse create(BookingRequest request) {
        if (request.getEndTime().isBefore(request.getStartTime())
                || request.getEndTime().equals(request.getStartTime())) {
            throw new ApiException("End time must be after start time", HttpStatus.BAD_REQUEST);
        }
        if (request.getDate().isBefore(LocalDate.now())) {
            throw new ApiException("Date cannot be in the past", HttpStatus.BAD_REQUEST);
        }

        Room room = roomRepository.findById(request.getRoomId())
                .orElseThrow(() -> new ApiException("Room not found", HttpStatus.NOT_FOUND));

        boolean clash = bookingRepository.existsOverlapping(
                room.getId(),
                request.getDate(),
                request.getStartTime(),
                request.getEndTime()
        );
        if (clash) {
            throw new ApiException(
                    "This room is already booked for the selected time slot",
                    HttpStatus.CONFLICT
            );
        }

        Booking booking = new Booking();
        booking.setRoom(room);
        booking.setBookedBy(request.getBookedBy().trim());
        booking.setMeetingTitle(request.getMeetingTitle().trim());
        booking.setDate(request.getDate());
        booking.setStartTime(request.getStartTime());
        booking.setEndTime(request.getEndTime());

        return BookingResponse.from(bookingRepository.save(booking));
    }

    public DayScheduleResponse getByDate(LocalDate date) {
        DayScheduleResponse schedule = new DayScheduleResponse(date.toString());
        List<Booking> bookings = bookingRepository.findByDateOrderByStartTimeAsc(date);
        for (Booking booking : bookings) {
            schedule.addBooking(booking.getRoom().getName(), BookingResponse.from(booking));
        }
        return schedule;
    }

    public List<BookingResponse> getByBookedBy(String bookedBy) {
        return bookingRepository
                .findByBookedByIgnoreCaseOrderByDateAscStartTimeAsc(bookedBy.trim())
                .stream()
                .map(BookingResponse::from)
                .toList();
    }

    public List<String> listBookers() {
        return bookingRepository.findDistinctBookedBy();
    }

    @Transactional
    public void cancel(Long id) {
        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new ApiException("Booking not found", HttpStatus.NOT_FOUND));

        LocalDateTime endDateTime = LocalDateTime.of(booking.getDate(), booking.getEndTime());
        if (endDateTime.isBefore(LocalDateTime.now()) || endDateTime.isEqual(LocalDateTime.now())) {
            throw new ApiException("Past bookings cannot be cancelled", HttpStatus.BAD_REQUEST);
        }

        bookingRepository.delete(booking);
    }
}
