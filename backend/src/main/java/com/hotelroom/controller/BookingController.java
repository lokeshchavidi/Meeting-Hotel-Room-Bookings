package com.hotelroom.controller;

import com.hotelroom.dto.BookingRequest;
import com.hotelroom.dto.BookingResponse;
import com.hotelroom.dto.DayScheduleResponse;
import com.hotelroom.service.BookingService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/bookings")
public class BookingController {

    private final BookingService bookingService;

    public BookingController(BookingService bookingService) {
        this.bookingService = bookingService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public BookingResponse create(@Valid @RequestBody BookingRequest request) {
        return bookingService.create(request);
    }

    @GetMapping
    public Object getBookings(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            @RequestParam(required = false) String bookedBy
    ) {
        if (date != null) {
            return bookingService.getByDate(date);
        }
        if (bookedBy != null && !bookedBy.isBlank()) {
            return bookingService.getByBookedBy(bookedBy);
        }
        throw new com.hotelroom.exception.ApiException(
                "Provide either date or bookedBy query parameter",
                HttpStatus.BAD_REQUEST
        );
    }

    @GetMapping("/bookers")
    public List<String> listBookers() {
        return bookingService.listBookers();
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void cancel(@PathVariable Long id) {
        bookingService.cancel(id);
    }
}
