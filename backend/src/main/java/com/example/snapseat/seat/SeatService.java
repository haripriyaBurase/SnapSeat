
package com.example.snapseat.seat;

import com.example.snapseat.event.Event;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Service
public class SeatService {

    private final SeatRepository sr;

    private static final int TOTAL_SEATS = 100;

    private static final BigDecimal REGULAR_PRICE =
            new BigDecimal("300.00");

    private static final BigDecimal PREMIUM_PRICE =
            new BigDecimal("500.00");

    private static final BigDecimal VIP_PRICE =
            new BigDecimal("800.00");

    public SeatService(SeatRepository sr) {
        this.sr = sr;
    }

    // Get all seats for an event
    @Transactional(readOnly = true)
    public List<Seat> getSeatsByEvent(Long eventId) {
        return sr.findByEventId(eventId);
    }

    // Generate 100 seats for an event
    @Transactional
    public int generateSeats(Event event) {

        if (event == null || event.getId() == null) {
            throw new IllegalArgumentException(
                    "A saved event is required to generate seats"
            );
        }

        List<Seat> existingSeats =
                sr.findByEventId(event.getId());

        Set<String> existingSeatNumbers = new HashSet<>();

        for (Seat seat : existingSeats) {
            existingSeatNumbers.add(seat.getSeatNumber());
        }

        List<Seat> newSeats = new ArrayList<>();

        for (int i = 1; i <= TOTAL_SEATS; i++) {

            // Generate rows A-J and positions 1-10
            int rowIndex = (i - 1) / 10;
            int seatPosition = ((i - 1) % 10) + 1;

            String seatNumber =
                    (char) ('A' + rowIndex)
                            + String.valueOf(seatPosition);

            // Avoid duplicate seat creation
            if (existingSeatNumbers.contains(seatNumber)) {
                continue;
            }

            Seat seat = new Seat();

            seat.setEvent(event);
            seat.setSeatNumber(seatNumber);
            seat.setStatus(SeatStatus.AVAILABLE);

            // First 60 seats: REGULAR
            if (i <= 60) {

                seat.setTier(SeatTier.REGULAR);
                seat.setPrice(REGULAR_PRICE);

            }
            // Next 30 seats: PREMIUM
            else if (i <= 90) {

                seat.setTier(SeatTier.PREMIUM);
                seat.setPrice(PREMIUM_PRICE);

            }
            // Last 10 seats: VIP
            else {

                seat.setTier(SeatTier.VIP);
                seat.setPrice(VIP_PRICE);
            }

            newSeats.add(seat);
        }

        if (!newSeats.isEmpty()) {
            sr.saveAll(newSeats);
        }

        return newSeats.size();
    }
}
