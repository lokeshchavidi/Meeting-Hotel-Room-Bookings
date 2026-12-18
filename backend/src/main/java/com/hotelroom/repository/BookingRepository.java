package com.hotelroom.repository;

import com.hotelroom.model.Booking;
import com.hotelroom.model.BookingStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

public interface BookingRepository extends JpaRepository<Booking, Long> {

    List<Booking> findByDateOrderByStartTimeAsc(LocalDate date);

    List<Booking> findByBookedByIgnoreCaseOrderByDateAscStartTimeAsc(String bookedBy);

    List<Booking> findByUserIdOrderByDateDescStartTimeDesc(Long userId);

    List<Booking> findAllByOrderByDateDescStartTimeDesc();

    List<Booking> findByStatusOrderByDateDescStartTimeDesc(BookingStatus status);

    boolean existsByRoomId(Long roomId);

    @Query("""
            SELECT COUNT(b) > 0 FROM Booking b
            WHERE b.room.id = :roomId
              AND b.date = :date
              AND b.status <> com.hotelroom.model.BookingStatus.CANCELLED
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

    long countByStatus(BookingStatus status);

    @Query("""
            SELECT COALESCE(SUM(b.amount), 0) FROM Booking b
            WHERE b.status = com.hotelroom.model.BookingStatus.CONFIRMED
               OR b.status = com.hotelroom.model.BookingStatus.COMPLETED
            """)
    BigDecimal sumPaidAmount();

    long countByDate(LocalDate date);
}
