package com.hotelroom;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

import java.net.URI;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;

@SpringBootApplication
public class MeetingRoomBookingApplication {

    public static void main(String[] args) {
        configureDatabaseUrlFromEnv();
        SpringApplication.run(MeetingRoomBookingApplication.class, args);
    }

    /**
     * Render provides DATABASE_URL as postgres://user:pass@host/db
     * Spring Boot expects jdbc:postgresql://...
     */
    private static void configureDatabaseUrlFromEnv() {
        if (System.getenv("SPRING_DATASOURCE_URL") != null) {
            return;
        }
        String databaseUrl = System.getenv("DATABASE_URL");
        if (databaseUrl == null || databaseUrl.isBlank()) {
            return;
        }
        try {
            String normalized = databaseUrl.trim();
            if (normalized.startsWith("postgres://")) {
                normalized = "postgresql://" + normalized.substring("postgres://".length());
            }
            URI uri = URI.create(normalized);
            String userInfo = uri.getUserInfo();
            if (userInfo != null) {
                String[] parts = userInfo.split(":", 2);
                System.setProperty("spring.datasource.username", decode(parts[0]));
                if (parts.length > 1) {
                    System.setProperty("spring.datasource.password", decode(parts[1]));
                }
            }
            String jdbc = "jdbc:postgresql://" + uri.getHost()
                    + (uri.getPort() > 0 ? ":" + uri.getPort() : "")
                    + uri.getPath()
                    + (uri.getQuery() != null ? "?" + uri.getQuery() : "");
            System.setProperty("spring.datasource.url", jdbc);
            System.setProperty("spring.datasource.driver-class-name", "org.postgresql.Driver");
        } catch (Exception ex) {
            throw new IllegalStateException("Invalid DATABASE_URL for Postgres", ex);
        }
    }

    private static String decode(String value) {
        return URLDecoder.decode(value, StandardCharsets.UTF_8);
    }
}
