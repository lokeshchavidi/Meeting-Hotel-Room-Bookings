package com.hotelroom.service;

import com.hotelroom.dto.PaymentGatewayRequest;
import com.hotelroom.dto.PaymentGatewayResponse;
import com.hotelroom.exception.ApiException;
import com.hotelroom.model.GatewayMode;
import com.hotelroom.model.PaymentGatewayConfig;
import com.hotelroom.repository.PaymentGatewayConfigRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Map;

@Service
public class PaymentGatewayService {

    private static final String PROVIDER = "RAZORPAY";

    private final PaymentGatewayConfigRepository repository;

    public PaymentGatewayService(PaymentGatewayConfigRepository repository) {
        this.repository = repository;
    }

    public PaymentGatewayResponse getAdminConfig() {
        return PaymentGatewayResponse.from(getOrCreate());
    }

    /** Safe public status for checkout UI (no secrets). */
    public Map<String, Object> publicStatus() {
        PaymentGatewayConfig config = getOrCreate();
        boolean ready = config.isEnabled()
                && config.getKeyId() != null && !config.getKeyId().isBlank()
                && config.getKeySecret() != null && !config.getKeySecret().isBlank();
        return Map.of(
                "provider", PROVIDER,
                "enabled", ready,
                "mode", config.getMode().name(),
                "currency", config.getCurrency() != null ? config.getCurrency() : "INR",
                "keyId", ready ? config.getKeyId() : "",
                "merchantName", config.getMerchantName() != null ? config.getMerchantName() : ""
        );
    }

    @Transactional
    public PaymentGatewayResponse save(PaymentGatewayRequest request) {
        PaymentGatewayConfig config = getOrCreate();

        String keyId = request.getKeyId().trim();
        if (!keyId.startsWith("rzp_test_") && !keyId.startsWith("rzp_live_")) {
            throw new ApiException(
                    "Key ID should look like rzp_test_… or rzp_live_… from the Razorpay dashboard",
                    HttpStatus.BAD_REQUEST
            );
        }

        if (request.getMode() == GatewayMode.TEST && !keyId.startsWith("rzp_test_")) {
            throw new ApiException("TEST mode requires a rzp_test_ Key ID", HttpStatus.BAD_REQUEST);
        }
        if (request.getMode() == GatewayMode.LIVE && !keyId.startsWith("rzp_live_")) {
            throw new ApiException("LIVE mode requires a rzp_live_ Key ID", HttpStatus.BAD_REQUEST);
        }

        config.setProvider(PROVIDER);
        config.setEnabled(request.isEnabled());
        config.setMode(request.getMode());
        config.setKeyId(keyId);

        String incomingSecret = request.getKeySecret();
        if (incomingSecret != null && !incomingSecret.isBlank() && !incomingSecret.contains("•")) {
            config.setKeySecret(incomingSecret.trim());
        } else if (config.getKeySecret() == null || config.getKeySecret().isBlank()) {
            throw new ApiException("Razorpay Key Secret is required", HttpStatus.BAD_REQUEST);
        }

        String webhook = request.getWebhookSecret();
        if (webhook != null && !webhook.isBlank() && !webhook.contains("•")) {
            config.setWebhookSecret(webhook.trim());
        }

        config.setMerchantName(request.getMerchantName().trim());
        config.setMerchantEmail(request.getMerchantEmail().trim());
        config.setAccountId(blankToNull(request.getAccountId()));
        config.setCurrency(request.getCurrency() != null ? request.getCurrency().trim().toUpperCase() : "INR");
        config.setCompanyName(blankToNull(request.getCompanyName()));
        config.setWebsiteUrl(blankToNull(request.getWebsiteUrl()));
        config.setCallbackUrl(blankToNull(request.getCallbackUrl()));
        config.setSupportPhone(blankToNull(request.getSupportPhone()));
        config.setNotes(blankToNull(request.getNotes()));
        config.setUpdatedAt(LocalDateTime.now());

        return PaymentGatewayResponse.from(repository.save(config));
    }

    private PaymentGatewayConfig getOrCreate() {
        return repository.findFirstByProviderIgnoreCase(PROVIDER).orElseGet(() -> {
            PaymentGatewayConfig created = new PaymentGatewayConfig();
            created.setProvider(PROVIDER);
            created.setEnabled(false);
            created.setMode(GatewayMode.TEST);
            created.setCurrency("INR");
            created.setUpdatedAt(LocalDateTime.now());
            return repository.save(created);
        });
    }

    private String blankToNull(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }
        return value.trim();
    }
}
