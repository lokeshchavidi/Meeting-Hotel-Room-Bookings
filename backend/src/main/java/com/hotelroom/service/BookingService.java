package com.hotelroom.service;

import com.hotelroom.dto.BookingRequest;
import com.hotelroom.dto.BookingResponse;
import com.hotelroom.dto.DashboardStats;
import com.hotelroom.dto.DayScheduleResponse;
import com.hotelroom.exception.ApiException;
import com.hotelroom.model.*;
import com.hotelroom.repository.BookingRepository;
import com.hotelroom.repository.RoomRepository;
import com.hotelroom.security.UserPrincipal;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
public class BookingService {

    private final BookingRepository bookingRepository;
    private final RoomRepository roomRepository;

    public BookingService(BookingRepository bookingRepository, RoomRepository roomRepository) {
        this.bookingRepository = bookingRepository;
        this.roomRepository = roomRepository;
    }

    @Transactional
    public BookingResponse create(BookingRequest request, UserPrincipal principal) {
        if (request.getEndTime().isBefore(request.getStartTime())
                || request.getEndTime().equals(request.getStartTime())) {
            throw new ApiException("End time must be after start time", HttpStatus.BAD_REQUEST);
        }
        if (request.getDate().isBefore(LocalDate.now())) {
            throw new ApiException("Date cannot be in the past", HttpStatus.BAD_REQUEST);
        }
        if (request.getPaymentMethod() == null) {
            throw new ApiException("Payment method is required", HttpStatus.BAD_REQUEST);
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

        User user = principal.getUser();
        BigDecimal amount = calculateAmount(room);

        // Simulated payment gateway — always succeeds for demo payment methods
        String paymentRef = "PAY-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();

        Booking booking = new Booking();
        booking.setRoom(room);
        booking.setUser(user);
        booking.setBookedBy(user.getFullName());
        booking.setMeetingTitle(request.getMeetingTitle().trim());
        booking.setDate(request.getDate());
        booking.setStartTime(request.getStartTime());
        booking.setEndTime(request.getEndTime());
        booking.setStatus(BookingStatus.CONFIRMED);
        booking.setPaymentMethod(request.getPaymentMethod());
        booking.setAmount(amount);
        booking.setPaymentReference(paymentRef);
        booking.setPaidAt(LocalDateTime.now());
        booking.setCreatedAt(LocalDateTime.now());

        return BookingResponse.from(bookingRepository.save(booking));
    }

    public DayScheduleResponse getByDate(LocalDate date) {
        DayScheduleResponse schedule = new DayScheduleResponse(date.toString());
        List<Booking> bookings = bookingRepository.findByDateOrderByStartTimeAsc(date);
        for (Booking booking : bookings) {
            if (booking.getStatus() == BookingStatus.CANCELLED) {
                continue;
            }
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

    public List<BookingResponse> getMine(UserPrincipal principal) {
        return bookingRepository.findByUserIdOrderByDateDescStartTimeDesc(principal.getId())
                .stream()
                .map(BookingResponse::from)
                .toList();
    }

    public List<String> listBookers() {
        return bookingRepository.findDistinctBookedBy();
    }

    public List<BookingResponse> getAll(BookingStatus status) {
        List<Booking> bookings = status == null
                ? bookingRepository.findAllByOrderByDateDescStartTimeDesc()
                : bookingRepository.findByStatusOrderByDateDescStartTimeDesc(status);
        return bookings.stream().map(BookingResponse::from).toList();
    }

    public DashboardStats dashboardStats() {
        return new DashboardStats(
                bookingRepository.count(),
                bookingRepository.countByStatus(BookingStatus.CONFIRMED),
                bookingRepository.countByStatus(BookingStatus.CANCELLED),
                bookingRepository.countByStatus(BookingStatus.COMPLETED),
                bookingRepository.countByDate(LocalDate.now()),
                bookingRepository.sumPaidAmount()
        );
    }

    @Transactional
    public BookingResponse updateStatus(Long id, BookingStatus status) {
        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new ApiException("Booking not found", HttpStatus.NOT_FOUND));
        booking.setStatus(status);
        return BookingResponse.from(bookingRepository.save(booking));
    }

    @Transactional
    public void cancel(Long id, UserPrincipal principal) {
        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new ApiException("Booking not found", HttpStatus.NOT_FOUND));

        boolean isOwner = booking.getUser() != null && booking.getUser().getId().equals(principal.getId());
        boolean isAdmin = principal.getRole() == Role.ADMIN;
        if (!isOwner && !isAdmin) {
            throw new ApiException("You can only cancel your own bookings", HttpStatus.FORBIDDEN);
        }

        LocalDateTime endDateTime = LocalDateTime.of(booking.getDate(), booking.getEndTime());
        if (endDateTime.isBefore(LocalDateTime.now()) || endDateTime.isEqual(LocalDateTime.now())) {
            throw new ApiException("Past bookings cannot be cancelled", HttpStatus.BAD_REQUEST);
        }

        if (booking.getStatus() == BookingStatus.CANCELLED) {
            throw new ApiException("Booking is already cancelled", HttpStatus.BAD_REQUEST);
        }

        booking.setStatus(BookingStatus.CANCELLED);
        bookingRepository.save(booking);
    }

    private BigDecimal calculateAmount(Room room) {
        int base = 120 + room.getCapacity() * 8;
        return BigDecimal.valueOf(base);
    }
}
