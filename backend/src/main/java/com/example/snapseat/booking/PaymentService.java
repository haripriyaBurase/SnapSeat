
package com.example.snapseat.booking;

import com.example.snapseat.booking.dto.BookingReceipt;
import com.example.snapseat.booking.dto.BookingReceipt.SeatReceipt;
import com.example.snapseat.seat.Seat;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.Comparator;
import java.util.List;

@Service
public class PaymentService {

    private final BookingService bookingService;

    public PaymentService(BookingService bookingService) {
        this.bookingService = bookingService;
    }

    @Transactional
    public BookingReceipt confirmPayment(Long bookingId, String email) {

        // Use the single confirmation implementation
        Booking booking = bookingService.payForBooking(bookingId, email);

        // Collect every seat in this booking
        List<SeatReceipt> seats = booking.getBookingSeats()
                .stream()
                .map(bookingSeat -> bookingSeat.getSeat())
                .sorted(Comparator.comparing(Seat::getSeatNumber))
                .map(seat -> new SeatReceipt(
                        seat.getId(),
                        seat.getSeatNumber(),
                        seat.getPrice()
                ))
                .toList();

        // Calculate combined price
        BigDecimal totalAmount = seats.stream()
                .map(SeatReceipt::price)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        Seat firstSeat = booking.getBookingSeats()
                .stream()
                .map(bookingSeat -> bookingSeat.getSeat())
                .min(Comparator.comparing(Seat::getSeatNumber))
                .orElseThrow();

        // Return one receipt for the complete booking
        return new BookingReceipt(
                booking.getId(),
                booking.getEvent().getId(),
                booking.getEvent().getTitle(),
                booking.getEvent().getVenue(),
                firstSeat.getId(),
                firstSeat.getSeatNumber(),
                seats,
                totalAmount,
                booking.getStatus(),
                "SUCCESS",
                booking.getUpdatedAt()
        );
    }
}
