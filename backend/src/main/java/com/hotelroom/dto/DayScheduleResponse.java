package com.hotelroom.dto;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

public class DayScheduleResponse {

    private String date;
    private Map<String, List<BookingResponse>> bookingsByRoom = new LinkedHashMap<>();

    public DayScheduleResponse() {
    }

    public DayScheduleResponse(String date) {
        this.date = date;
    }

    public void addBooking(String roomName, BookingResponse booking) {
        bookingsByRoom.computeIfAbsent(roomName, key -> new ArrayList<>()).add(booking);
    }

    public String getDate() {
        return date;
    }

    public void setDate(String date) {
        this.date = date;
    }

    public Map<String, List<BookingResponse>> getBookingsByRoom() {
        return bookingsByRoom;
    }

    public void setBookingsByRoom(Map<String, List<BookingResponse>> bookingsByRoom) {
        this.bookingsByRoom = bookingsByRoom;
    }
}
