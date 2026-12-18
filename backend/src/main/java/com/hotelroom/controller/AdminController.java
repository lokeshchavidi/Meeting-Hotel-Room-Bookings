package com.hotelroom.controller;

import com.hotelroom.dto.BookingResponse;
import com.hotelroom.dto.DashboardStats;
import com.hotelroom.dto.StatusUpdateRequest;
import com.hotelroom.model.BookingStatus;
import com.hotelroom.service.BookingService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final BookingService bookingService;

    public AdminController(BookingService bookingService) {
        this.bookingService = bookingService;
    }

    @GetMapping("/dashboard")
    public DashboardStats dashboard() {
        return bookingService.dashboardStats();
    }

    @GetMapping("/bookings")
    public List<BookingResponse> bookings(@RequestParam(required = false) BookingStatus status) {
        return bookingService.getAll(status);
    }

    @PatchMapping("/bookings/{id}/status")
    public BookingResponse updateStatus(
            @PathVariable Long id,
            @Valid @RequestBody StatusUpdateRequest request
    ) {
        return bookingService.updateStatus(id, request.getStatus());
    }
}
