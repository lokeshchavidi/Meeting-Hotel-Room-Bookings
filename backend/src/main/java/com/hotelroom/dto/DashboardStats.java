package com.hotelroom.dto;

import java.math.BigDecimal;

public class DashboardStats {

    private long totalBookings;
    private long confirmed;
    private long cancelled;
    private long completed;
    private long todayBookings;
    private BigDecimal revenue;

    public DashboardStats(
            long totalBookings,
            long confirmed,
            long cancelled,
            long completed,
            long todayBookings,
            BigDecimal revenue
    ) {
        this.totalBookings = totalBookings;
        this.confirmed = confirmed;
        this.cancelled = cancelled;
        this.completed = completed;
        this.todayBookings = todayBookings;
        this.revenue = revenue;
    }

    public long getTotalBookings() {
        return totalBookings;
    }

    public long getConfirmed() {
        return confirmed;
    }

    public long getCancelled() {
        return cancelled;
    }

    public long getCompleted() {
        return completed;
    }

    public long getTodayBookings() {
        return todayBookings;
    }

    public BigDecimal getRevenue() {
        return revenue;
    }
}
