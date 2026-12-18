package com.hotelroom.controller;

import com.hotelroom.dto.BookingResponse;
import com.hotelroom.dto.DashboardStats;
import com.hotelroom.dto.PaymentGatewayRequest;
import com.hotelroom.dto.PaymentGatewayResponse;
import com.hotelroom.dto.StatusUpdateRequest;
import com.hotelroom.model.BookingStatus;
import com.hotelroom.service.BookingService;
import com.hotelroom.service.PaymentGatewayService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final BookingService bookingService;
    private final PaymentGatewayService paymentGatewayService;

    public AdminController(BookingService bookingService, PaymentGatewayService paymentGatewayService) {
        this.bookingService = bookingService;
        this.paymentGatewayService = paymentGatewayService;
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

    @GetMapping("/payment-gateway")
    public PaymentGatewayResponse getPaymentGateway() {
        return paymentGatewayService.getAdminConfig();
    }

    @PutMapping("/payment-gateway")
    public PaymentGatewayResponse savePaymentGateway(@Valid @RequestBody PaymentGatewayRequest request) {
        return paymentGatewayService.save(request);
    }
}

