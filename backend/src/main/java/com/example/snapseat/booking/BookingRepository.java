
package com.example.snapseat.booking;

import jakarta.persistence.LockModeType;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.Optional;

public interface BookingRepository extends JpaRepository<Booking, Long> {

    @Query("""
        SELECT DISTINCT b FROM Booking b
        JOIN b.bookingSeats bs
        WHERE bs.seat.id = :seatId
        AND b.status = :status
    """)
    Optional<Booking> findBySeatIdAndStatus(
            @Param("seatId") Long seatId,
            @Param("status") BookingStatus status
    );

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT b FROM Booking b WHERE b.id = :bookingId")
    Optional<Booking> findByIdForUpdate(
            @Param("bookingId") Long bookingId
    );

    @Query("""
        SELECT b FROM Booking b
        WHERE b.user.email = :email
        AND b.status = :status
        AND b.bookingSeats IS NOT EMPTY
        AND NOT EXISTS (
            SELECT bs FROM BookingSeat bs
            WHERE bs.booking = b
            AND (
                bs.seat.status <> com.example.snapseat.seat.SeatStatus.LOCKED
                OR bs.seat.lockedUntil IS NULL
                OR bs.seat.lockedUntil <= :now
                OR bs.seat.lockedBy IS NULL
                OR bs.seat.lockedBy.email <> :email
            )
        )
        ORDER BY b.createdAt DESC
    """)
    List<Booking> findActiveBookings(
            @Param("email") String email,
            @Param("status") BookingStatus status,
            @Param("now") OffsetDateTime now
    );

    List<Booking> findByUserEmailOrderByCreatedAtDesc(String email);


    @Query("""
    SELECT b FROM Booking b
    WHERE b.id = :bookingId
    AND b.user.email = :email
""")
    Optional<Booking> findByIdAndUserEmail(
            @Param("bookingId") Long bookingId,
            @Param("email") String email
    );
}
