
package com.example.snapseat.booking.dto;

import com.example.snapseat.booking.BookingStatus;

import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.List;

public record BookingReceipt(
        Long bookingId,
        Long eventId,
        String eventName,
        String venue,

        // Backward compatibility: first seat
        Long seatId,
        String seatNumber,

        // All seats in this booking
        List<SeatReceipt> seats,

        // Combined price of all seats
        BigDecimal amount,

        BookingStatus bookingStatus,
        String paymentStatus,
        OffsetDateTime bookingTime
) {

    public record SeatReceipt(
            Long seatId,
            String seatNumber,
            BigDecimal price
    ) {}
}
