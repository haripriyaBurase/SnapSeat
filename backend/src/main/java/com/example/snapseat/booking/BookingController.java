
package com.example.snapseat.booking;

import com.example.snapseat.booking.dto.BookingResponse;
import com.example.snapseat.booking.dto.MyBookingResponse;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ContentDisposition;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;

@RestController
@RequestMapping("/api/bookings")
public class BookingController {

    private final BookingService bs;
    private final BookingRepository bookingRepository;

    public BookingController(
            BookingService bs,
            BookingRepository bookingRepository
    ) {
        this.bs = bs;
        this.bookingRepository = bookingRepository;
    }

    // Reserve multiple seats under one booking
    @PostMapping("/reserve")
    public ResponseEntity<BookingResponse> reserveSeats(
            @RequestBody List<Long> seatIds,
            Authentication auth
    ) {

        String email = auth.getName();

        Booking booking = bs.bookSeats(seatIds, email);

        List<Long> reservedSeatIds = booking.getBookingSeats()
                .stream()
                .map(bs -> bs.getSeat().getId())
                .toList();

        var firstSeat = booking.getBookingSeats()
                .get(0)
                .getSeat();

        BookingResponse response = new BookingResponse(
                booking.getId(),
                reservedSeatIds.get(0),
                reservedSeatIds,
                booking.getEvent().getId(),
                booking.getStatus(),
                booking.getCreatedAt(),
                firstSeat.getLockedUntil()
        );

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }

    // Backward-compatible single-seat reservation
    @PostMapping("/reserve/{seatId}")
    public ResponseEntity<BookingResponse> reserveSeat(
            @PathVariable Long seatId,
            Authentication auth
    ) {

        String email = auth.getName();

        Booking booking = bs.bookSeat(seatId, email);

        List<Long> reservedSeatIds = booking.getBookingSeats()
                .stream()
                .map(bs -> bs.getSeat().getId())
                .toList();

        var seat = booking.getBookingSeats()
                .get(0)
                .getSeat();

        BookingResponse response = new BookingResponse(
                booking.getId(),
                reservedSeatIds.get(0),
                reservedSeatIds,
                booking.getEvent().getId(),
                booking.getStatus(),
                booking.getCreatedAt(),
                seat.getLockedUntil()
        );

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }

    // Restore the logged-in user's active booking
    @GetMapping("/my-active")
    public ResponseEntity<BookingResponse> getMyActiveBooking(
            Authentication auth
    ) {

        String email = auth.getName();

        return bs.getActiveBooking(email)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.noContent().build());
    }

    // Confirm payment for the entire booking
    @PostMapping("/{bookingId}/pay")
    public ResponseEntity<BookingResponse> payForBooking(
            @PathVariable Long bookingId,
            Authentication auth
    ) {

        String email = auth.getName();

        Booking booking = bs.payForBooking(bookingId, email);

        List<Long> reservedSeatIds = booking.getBookingSeats()
                .stream()
                .map(bs -> bs.getSeat().getId())
                .toList();

        var seat = booking.getBookingSeats()
                .get(0)
                .getSeat();

        BookingResponse response = new BookingResponse(
                booking.getId(),
                reservedSeatIds.get(0),
                reservedSeatIds,
                booking.getEvent().getId(),
                booking.getStatus(),
                booking.getCreatedAt(),
                seat.getLockedUntil()
        );

        return ResponseEntity.ok(response);
    }

    // Get all bookings of the logged-in user
    @GetMapping("/my-bookings")
    public ResponseEntity<List<MyBookingResponse>> getMyBookings(
            Authentication auth
    ) {

        String email = auth.getName();

        List<MyBookingResponse> bookings = bs.getMyBookings(email);

        return ResponseEntity.ok(bookings);
    }


    // Download the confirmed booking's PDF ticket
    @GetMapping("/{bookingId}/ticket")
    public ResponseEntity<?> downloadTicket(
            @PathVariable Long bookingId,
            Authentication auth
    ) throws IOException {

        String email = auth.getName();

        // Verify that the booking belongs to the logged-in user
        Booking booking = bookingRepository
                .findByIdAndUserEmail(bookingId, email)
                .orElse(null);

        if (booking == null) {
            return ResponseEntity
                    .status(HttpStatus.NOT_FOUND)
                    .body("Booking not found.");
        }

        // Only confirmed bookings can download tickets
        if (booking.getStatus() != BookingStatus.CONFIRMED) {
            return ResponseEntity
                    .status(HttpStatus.CONFLICT)
                    .body("Tickets are available only for confirmed bookings.");
        }

        // Match the exact directory and filename used by the listener
        Path ticketPath = Path.of("tickets")
                .resolve("ticket-" + bookingId + ".pdf");

        // PDF generation happens asynchronously
        if (!Files.exists(ticketPath)) {
            return ResponseEntity
                    .status(HttpStatus.CONFLICT)
                    .body("Your ticket is still being generated. Please try again shortly.");
        }

        byte[] pdf = Files.readAllBytes(ticketPath);

        HttpHeaders headers = new HttpHeaders();

        headers.setContentType(MediaType.APPLICATION_PDF);

        headers.setContentDisposition(
                ContentDisposition.attachment()
                        .filename("SnapSeat-Ticket-" + bookingId + ".pdf")
                        .build()
        );

        headers.setContentLength(pdf.length);

        return new ResponseEntity<>(
                pdf,
                headers,
                HttpStatus.OK
        );
    }
}
