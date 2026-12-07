
package com.example.snapseat.booking;

import com.example.snapseat.booking.pdf.TicketPdfService;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.event.TransactionalEventListener;
import org.springframework.transaction.event.TransactionPhase;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;

@Component
public class BookingPostProcessingListener {

    private final BookingRepository bookingRepository;
    private final TicketPdfService ticketPdfService;

    private static final Logger log =
            LoggerFactory.getLogger(BookingPostProcessingListener.class);

    public BookingPostProcessingListener(
            BookingRepository bookingRepository,
            TicketPdfService ticketPdfService
    ) {
        this.bookingRepository = bookingRepository;
        this.ticketPdfService = ticketPdfService;
    }

    @Async("taskExecutor")
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    @Transactional(
            propagation = Propagation.REQUIRES_NEW,
            readOnly = true
    )
    public void processBooking(BookingConfirmedEvent event) {

        Long bookingId = event.getBookingId();

        log.info(
                "Background processing started | Booking: {} | Thread: {}",
                bookingId,
                Thread.currentThread().getName()
        );

        try {
            // Fetch booking inside the new read-only transaction
            Booking booking = bookingRepository.findById(bookingId)
                    .orElseThrow(() ->
                            new RuntimeException(
                                    "Booking not found: " + bookingId
                            )
                    );

            // Generate one PDF containing all booked seats
            byte[] pdf = ticketPdfService.generateTicket(booking);

            // Create tickets directory
            Path ticketsDirectory = Path.of("tickets");
            Files.createDirectories(ticketsDirectory);

            // Save PDF using the single booking ID
            Path ticketPath = ticketsDirectory.resolve(
                    "ticket-" + bookingId + ".pdf"
            );

            Files.write(ticketPath, pdf);

            log.info(
                    "Ticket PDF generated successfully: {}",
                    ticketPath
            );

            // Email placeholder
            log.info("Sending booking confirmation email...");

            log.info(
                    "Background processing completed for booking: {}",
                    bookingId
            );

        } catch (IOException e) {

            log.error(
                    "Failed to generate ticket PDF for booking: {}",
                    bookingId,
                    e
            );
        }
    }
}
