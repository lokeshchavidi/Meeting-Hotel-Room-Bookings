package com.hotelroom.repository;

import com.hotelroom.model.Booking;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

public interface BookingRepository extends JpaRepository<Booking, Long> {

    List<Booking> findByDateOrderByStartTimeAsc(LocalDate date);

    boolean existsByRoomId(Long roomId);

    List<Booking> findByBookedByIgnoreCaseOrderByDateAscStartTimeAsc(String bookedBy);

    @Query("""
            SELECT COUNT(b) > 0 FROM Booking b
            WHERE b.room.id = :roomId
              AND b.date = :date
              AND b.startTime < :endTime
              AND b.endTime > :startTime
            """)
    boolean existsOverlapping(
            @Param("roomId") Long roomId,
            @Param("date") LocalDate date,
            @Param("startTime") LocalTime startTime,
            @Param("endTime") LocalTime endTime
    );

    @Query("SELECT DISTINCT b.bookedBy FROM Booking b ORDER BY b.bookedBy ASC")
    List<String> findDistinctBookedBy();
}
