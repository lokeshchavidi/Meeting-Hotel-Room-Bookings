package com.hotelroom.controller;

import com.hotelroom.service.PaymentGatewayService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/payments")
public class PaymentController {

    private final PaymentGatewayService paymentGatewayService;

    public PaymentController(PaymentGatewayService paymentGatewayService) {
        this.paymentGatewayService = paymentGatewayService;
    }

    /** Public status for checkout (Key ID only when enabled — never the secret). */
    @GetMapping("/gateway-status")
    public Map<String, Object> gatewayStatus() {
        return paymentGatewayService.publicStatus();
    }
}
