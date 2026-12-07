
package com.example.snapseat.booking;

import com.example.snapseat.seat.Seat;
import com.example.snapseat.seat.SeatRepository;
import com.example.snapseat.seat.SeatStatus;

import org.springframework.stereotype.Service;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.transaction.annotation.Transactional;

import java.time.OffsetDateTime;
import java.util.List;

@Service
public class SeatExpirationService {

    private final SeatRepository seatRepository;
    private final BookingService bookingService;

    public SeatExpirationService(
            SeatRepository seatRepository,
            BookingService bookingService
    ) {
        this.seatRepository = seatRepository;
        this.bookingService = bookingService;
    }

    @Scheduled(fixedDelay = 30000)
    @Transactional
    public void releaseExpiredSeats() {

        OffsetDateTime now = OffsetDateTime.now();

        List<Seat> expiredSeats =
                seatRepository.findExpiredLockedSeats(
                        SeatStatus.LOCKED,
                        now
                );

        for (Seat seat : expiredSeats) {

            bookingService.expireExpiredReservationForSeat(
                    seat.getId()
            );
        }
    }
}
