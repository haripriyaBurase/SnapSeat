package com.example.snapseat.booking.dto;

import com.example.snapseat.booking.BookingStatus;

import java.time.OffsetDateTime;
import java.util.List;

public record BookingResponse(
        Long id,
        Long seatId,
        List<Long> seatIds,
        Long eventId,
        BookingStatus status,
        OffsetDateTime createdAt,
        OffsetDateTime lockedUntil
) {}