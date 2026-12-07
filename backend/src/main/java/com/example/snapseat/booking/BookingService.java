
package com.example.snapseat.booking;

import com.example.snapseat.booking.dto.BookingResponse;
import com.example.snapseat.booking.dto.MyBookingResponse;
import com.example.snapseat.event.SeatStatusChangedEvent;
import com.example.snapseat.seat.Seat;
import com.example.snapseat.seat.SeatRepository;
import com.example.snapseat.seat.SeatStatus;
import com.example.snapseat.seat.SeatUpdate;
import com.example.snapseat.user.User;
import com.example.snapseat.user.UserRepository;

import org.springframework.context.ApplicationEventPublisher;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashSet;
import java.util.List;
import java.util.Optional;

@Service
public class BookingService {

    private final BookingRepository br;
    private final SeatRepository sr;
    private final UserRepository ur;
    private final ApplicationEventPublisher eventPublisher;

    public BookingService(
            BookingRepository br,
            SeatRepository sr,
            UserRepository ur,
            ApplicationEventPublisher eventPublisher
    ) {
        this.br = br;
        this.sr = sr;
        this.ur = ur;
        this.eventPublisher = eventPublisher;
    }

    // Backward-compatible single-seat reservation
    @Transactional
    public Booking bookSeat(Long seatId, String email) {
        return bookSeats(List.of(seatId), email);
    }

    // Reserve multiple seats under one booking
    @Transactional
    public Booking bookSeats(List<Long> seatIds, String email) {

        if (seatIds == null || seatIds.isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Please select at least one seat"
            );
        }

        if (seatIds.contains(null)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid seat selection"
            );
        }

        if (new HashSet<>(seatIds).size() != seatIds.size()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Duplicate seats are not allowed"
            );
        }

        User user = ur.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "User not found"
                ));

        OffsetDateTime now = OffsetDateTime.now();

        // Lock seats in a consistent order
        List<Long> sortedIds = seatIds.stream()
                .sorted()
                .toList();

        List<Seat> selectedSeats = new ArrayList<>();

        for (Long seatId : sortedIds) {

            Seat seat = sr.findByIdForUpdate(seatId)
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.NOT_FOUND,
                            "Seat not found: " + seatId
                    ));

            if (seat.getStatus() == SeatStatus.BOOKED) {
                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "Seat " + seat.getSeatNumber()
                                + " is already booked"
                );
            }

            if (seat.getStatus() == SeatStatus.LOCKED
                    && seat.getLockedUntil() != null
                    && seat.getLockedUntil().isAfter(now)) {

                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "Seat " + seat.getSeatNumber()
                                + " is currently locked"
                );
            }

            // Expire an older pending booking if its lock has expired
            if (seat.getStatus() == SeatStatus.LOCKED) {

                Booking oldBooking = br.findBySeatIdAndStatus(
                        seatId,
                        BookingStatus.PENDING
                ).orElse(null);

                if (oldBooking != null) {
                    expireBooking(oldBooking);
                } else {
                    seat.setStatus(SeatStatus.AVAILABLE);
                    seat.setLockedBy(null);
                    seat.setLockedUntil(null);
                }
            }

            selectedSeats.add(seat);
        }

        // All selected seats must belong to the same event
        Long eventId = selectedSeats.get(0).getEvent().getId();

        boolean differentEvent = selectedSeats.stream()
                .anyMatch(seat ->
                        !seat.getEvent().getId().equals(eventId)
                );

        if (differentEvent) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "All seats must belong to the same event"
            );
        }

        OffsetDateTime lockExpiry = now.plusMinutes(5);

        // Lock all selected seats
        for (Seat seat : selectedSeats) {

            seat.setStatus(SeatStatus.LOCKED);
            seat.setLockedBy(user);
            seat.setLockedUntil(lockExpiry);

            sr.save(seat);
        }

        // Create one booking for all selected seats
        Booking booking = new Booking();

        booking.setUser(user);
        booking.setEvent(selectedSeats.get(0).getEvent());
        booking.setStatus(BookingStatus.PENDING);

        for (Seat seat : selectedSeats) {
            booking.addSeat(new BookingSeat(booking, seat));
        }

        Booking savedBooking = br.save(booking);

        // Publish updates for every selected seat
        for (Seat seat : selectedSeats) {
            publishSeatUpdate(seat);
        }

        return savedBooking;
    }

    // Restore the current user's active booking
    @Transactional(readOnly = true)
    public Optional<BookingResponse> getActiveBooking(String email) {

        OffsetDateTime now = OffsetDateTime.now();

        return br.findActiveBookings(
                        email,
                        BookingStatus.PENDING,
                        now
                )
                .stream()
                .findFirst()
                .filter(b -> !b.getBookingSeats().isEmpty())
                .map(b -> {

                    List<Long> seatIds = b.getBookingSeats()
                            .stream()
                            .map(bs -> bs.getSeat().getId())
                            .sorted()
                            .toList();

                    OffsetDateTime lockedUntil = b.getBookingSeats()
                            .stream()
                            .map(bs -> bs.getSeat().getLockedUntil())
                            .filter(time -> time != null)
                            .min(Comparator.naturalOrder())
                            .orElse(null);

                    return new BookingResponse(
                            b.getId(),
                            seatIds.get(0),
                            seatIds,
                            b.getEvent().getId(),
                            b.getStatus(),
                            b.getCreatedAt(),
                            lockedUntil
                    );
                });
    }

    // Confirm payment for all seats in one booking
    @Transactional
    public Booking payForBooking(Long bookingId, String email) {

        // Read booking to identify all seats before locking them
        Booking initialBooking = br.findById(bookingId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Booking not found"
                ));

        List<Long> seatIds = initialBooking.getBookingSeats()
                .stream()
                .map(bookingSeat -> bookingSeat.getSeat().getId())
                .sorted()
                .toList();

        if (seatIds.isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "This booking has no seats"
            );
        }

        // Lock every seat in a consistent order
        List<Seat> lockedSeats = new ArrayList<>();

        for (Long seatId : seatIds) {

            Seat seat = sr.findByIdForUpdate(seatId)
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.NOT_FOUND,
                            "Seat not found"
                    ));

            lockedSeats.add(seat);
        }

        // Lock the booking after locking its seats
        Booking booking = br.findByIdForUpdate(bookingId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Booking not found"
                ));

        // Verify ownership
        if (!booking.getUser().getEmail().equals(email)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You cannot pay for another user's booking"
            );
        }

        // Prevent duplicate payment
        if (booking.getStatus() == BookingStatus.CONFIRMED) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "This booking is already confirmed"
            );
        }

        if (booking.getStatus() != BookingStatus.PENDING) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "This booking is not pending"
            );
        }

        OffsetDateTime now = OffsetDateTime.now();

        // Validate every seat before confirming any of them
        for (Seat seat : lockedSeats) {

            if (seat.getLockedUntil() == null
                    || !seat.getLockedUntil().isAfter(now)) {

                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "Reservation expired. Please select the seats again."
                );
            }

            if (seat.getStatus() != SeatStatus.LOCKED
                    || seat.getLockedBy() == null
                    || !seat.getLockedBy().getEmail().equals(email)) {

                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "One or more seats are no longer reserved by you"
                );
            }
        }

        // Confirm the single booking
        booking.setStatus(BookingStatus.CONFIRMED);
        booking.setUpdatedAt(now);

        // Confirm all seats together
        for (Seat seat : lockedSeats) {

            seat.setStatus(SeatStatus.BOOKED);
            seat.setLockedBy(null);
            seat.setLockedUntil(null);

            sr.save(seat);
        }

        Booking confirmedBooking = br.save(booking);

        // Publish updates for every seat
        for (Seat seat : lockedSeats) {
            publishSeatUpdate(seat);
        }

        // Trigger PDF generation for this one booking
        eventPublisher.publishEvent(
                new BookingConfirmedEvent(confirmedBooking.getId())
        );

        return confirmedBooking;
    }

    // Expire a booking and release its expired seat locks
    private void expireBooking(Booking booking) {

        OffsetDateTime now = OffsetDateTime.now();

        booking.setStatus(BookingStatus.EXPIRED);
        booking.setUpdatedAt(now);

        for (BookingSeat bookingSeat : booking.getBookingSeats()) {

            Seat seat = bookingSeat.getSeat();

            boolean belongsToBookingUser =
                    seat.getLockedBy() != null
                            && seat.getLockedBy().getId()
                            .equals(booking.getUser().getId());

            boolean lockExpired =
                    seat.getLockedUntil() == null
                            || !seat.getLockedUntil().isAfter(now);

            if (seat.getStatus() == SeatStatus.LOCKED
                    && belongsToBookingUser
                    && lockExpired) {

                seat.setStatus(SeatStatus.AVAILABLE);
                seat.setLockedBy(null);
                seat.setLockedUntil(null);

                sr.save(seat);
                publishSeatUpdate(seat);
            }
        }

        br.save(booking);
    }

    // Publish seat status change event
    private void publishSeatUpdate(Seat seat) {

        SeatUpdate update = new SeatUpdate(
                seat.getId(),
                seat.getSeatNumber(),
                seat.getStatus(),
                seat.getEvent().getId()
        );

        eventPublisher.publishEvent(
                new SeatStatusChangedEvent(update)
        );
    }

    // Fetch all bookings of the logged-in user
    // One history row per seat; seats share the same booking ID
    @Transactional(readOnly = true)
    public List<MyBookingResponse> getMyBookings(String email) {

        return br.findByUserEmailOrderByCreatedAtDesc(email)
                .stream()
                .flatMap(booking -> booking.getBookingSeats()
                        .stream()
                        .map(bookingSeat -> {

                            Seat seat = bookingSeat.getSeat();

                            return new MyBookingResponse(
                                    booking.getId(),
                                    booking.getEvent().getTitle(),
                                    booking.getEvent().getEventDate(),
                                    booking.getEvent().getVenue(),
                                    seat.getSeatNumber(),
                                    seat.getTier().name(),
                                    seat.getPrice(),
                                    booking.getStatus(),
                                    booking.getCreatedAt()
                            );
                        })
                )
                .toList();
    }

    // Expire an expired reservation when the scheduler finds its seat
    @Transactional
    public void expireExpiredReservationForSeat(Long seatId) {

        Seat seat = sr.findByIdForUpdate(seatId)
                .orElse(null);

        if (seat == null) {
            return;
        }

        OffsetDateTime now = OffsetDateTime.now();

        // Check again because the seat may have changed
        if (seat.getStatus() != SeatStatus.LOCKED
                || seat.getLockedUntil() == null
                || seat.getLockedUntil().isAfter(now)) {
            return;
        }

        Booking booking = br.findBySeatIdAndStatus(
                seatId,
                BookingStatus.PENDING
        ).orElse(null);

        if (booking != null) {
            // Expire the complete group booking
            expireBooking(booking);
            return;
        }

        // Release an expired lock without a pending booking
        seat.setStatus(SeatStatus.AVAILABLE);
        seat.setLockedBy(null);
        seat.setLockedUntil(null);

        sr.save(seat);
        publishSeatUpdate(seat);
    }


}
