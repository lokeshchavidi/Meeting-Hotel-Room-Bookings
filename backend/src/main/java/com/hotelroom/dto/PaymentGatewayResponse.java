package com.hotelroom.dto;

import com.hotelroom.model.GatewayMode;
import com.hotelroom.model.PaymentGatewayConfig;

import java.time.LocalDateTime;

public class PaymentGatewayResponse {

    private Long id;
    private String provider;
    private boolean enabled;
    private boolean connected;
    private GatewayMode mode;
    private String keyId;
    private boolean keySecretSet;
    private String keySecretMasked;
    private boolean webhookSecretSet;
    private String merchantName;
    private String merchantEmail;
    private String accountId;
    private String currency;
    private String companyName;
    private String websiteUrl;
    private String callbackUrl;
    private String supportPhone;
    private String notes;
    private LocalDateTime updatedAt;

    public static PaymentGatewayResponse from(PaymentGatewayConfig config) {
        PaymentGatewayResponse response = new PaymentGatewayResponse();
        response.setId(config.getId());
        response.setProvider(config.getProvider());
        response.setEnabled(config.isEnabled());
        boolean hasKeys = notBlank(config.getKeyId()) && notBlank(config.getKeySecret());
        response.setConnected(config.isEnabled() && hasKeys);
        response.setMode(config.getMode());
        response.setKeyId(config.getKeyId());
        response.setKeySecretSet(notBlank(config.getKeySecret()));
        response.setKeySecretMasked(mask(config.getKeySecret()));
        response.setWebhookSecretSet(notBlank(config.getWebhookSecret()));
        response.setMerchantName(config.getMerchantName());
        response.setMerchantEmail(config.getMerchantEmail());
        response.setAccountId(config.getAccountId());
        response.setCurrency(config.getCurrency());
        response.setCompanyName(config.getCompanyName());
        response.setWebsiteUrl(config.getWebsiteUrl());
        response.setCallbackUrl(config.getCallbackUrl());
        response.setSupportPhone(config.getSupportPhone());
        response.setNotes(config.getNotes());
        response.setUpdatedAt(config.getUpdatedAt());
        return response;
    }

    private static boolean notBlank(String value) {
        return value != null && !value.isBlank();
    }

    private static String mask(String secret) {
        if (!notBlank(secret)) {
            return "";
        }
        if (secret.length() <= 4) {
            return "••••";
        }
        return "••••••••" + secret.substring(secret.length() - 4);
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getProvider() {
        return provider;
    }

    public void setProvider(String provider) {
        this.provider = provider;
    }

    public boolean isEnabled() {
        return enabled;
    }

    public void setEnabled(boolean enabled) {
        this.enabled = enabled;
    }

    public boolean isConnected() {
        return connected;
    }

    public void setConnected(boolean connected) {
        this.connected = connected;
    }

    public GatewayMode getMode() {
        return mode;
    }

    public void setMode(GatewayMode mode) {
        this.mode = mode;
    }

    public String getKeyId() {
        return keyId;
    }

    public void setKeyId(String keyId) {
        this.keyId = keyId;
    }

    public boolean isKeySecretSet() {
        return keySecretSet;
    }

    public void setKeySecretSet(boolean keySecretSet) {
        this.keySecretSet = keySecretSet;
    }

    public String getKeySecretMasked() {
        return keySecretMasked;
    }

    public void setKeySecretMasked(String keySecretMasked) {
        this.keySecretMasked = keySecretMasked;
    }

    public boolean isWebhookSecretSet() {
        return webhookSecretSet;
    }

    public void setWebhookSecretSet(boolean webhookSecretSet) {
        this.webhookSecretSet = webhookSecretSet;
    }

    public String getMerchantName() {
        return merchantName;
    }

    public void setMerchantName(String merchantName) {
        this.merchantName = merchantName;
    }

    public String getMerchantEmail() {
        return merchantEmail;
    }

    public void setMerchantEmail(String merchantEmail) {
        this.merchantEmail = merchantEmail;
    }

    public String getAccountId() {
        return accountId;
    }

    public void setAccountId(String accountId) {
        this.accountId = accountId;
    }

    public String getCurrency() {
        return currency;
    }

    public void setCurrency(String currency) {
        this.currency = currency;
    }

    public String getCompanyName() {
        return companyName;
    }

    public void setCompanyName(String companyName) {
        this.companyName = companyName;
    }

    public String getWebsiteUrl() {
        return websiteUrl;
    }

    public void setWebsiteUrl(String websiteUrl) {
        this.websiteUrl = websiteUrl;
    }

    public String getCallbackUrl() {
        return callbackUrl;
    }

    public void setCallbackUrl(String callbackUrl) {
        this.callbackUrl = callbackUrl;
    }

    public String getSupportPhone() {
        return supportPhone;
    }

    public void setSupportPhone(String supportPhone) {
        this.supportPhone = supportPhone;
    }

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }
}
