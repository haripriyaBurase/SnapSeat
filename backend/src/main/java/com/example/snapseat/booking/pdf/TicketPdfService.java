
package com.example.snapseat.booking.pdf;

import com.example.snapseat.booking.Booking;
import com.example.snapseat.booking.BookingSeat;

import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDPage;
import org.apache.pdfbox.pdmodel.PDPageContentStream;
import org.apache.pdfbox.pdmodel.common.PDRectangle;
import org.apache.pdfbox.pdmodel.font.PDType1Font;
import org.apache.pdfbox.pdmodel.font.Standard14Fonts;

import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.math.BigDecimal;
import java.time.format.DateTimeFormatter;
import java.util.Comparator;
import java.util.List;

@Service
public class TicketPdfService {

    public byte[] generateTicket(Booking booking) throws IOException {

        try (PDDocument document = new PDDocument();
             ByteArrayOutputStream output = new ByteArrayOutputStream()) {

            PDPage page = new PDPage(PDRectangle.A4);
            document.addPage(page);

            try (PDPageContentStream content =
                         new PDPageContentStream(document, page)) {

                // Header
                writeLine(
                        content,
                        "SNAPSEAT",
                        750,
                        22,
                        Standard14Fonts.FontName.HELVETICA_BOLD
                );

                writeLine(
                        content,
                        "YOUR EVENT TICKET",
                        715,
                        12,
                        Standard14Fonts.FontName.HELVETICA
                );

                // Booking details
                writeLine(content,
                        "Booking ID: " + booking.getId(), 665);

                writeLine(content,
                        "Event: " + booking.getEvent().getTitle(), 635);

                writeLine(content,
                        "Venue: " + booking.getEvent().getVenue(), 610);

                String eventDate = booking.getEvent()
                        .getEventDate()
                        .format(DateTimeFormatter.ofPattern(
                                "dd MMM yyyy HH:mm"
                        ));

                writeLine(content, "Date: " + eventDate, 585);

                // Seat details
                writeLine(
                        content,
                        "BOOKED SEATS",
                        535,
                        13,
                        Standard14Fonts.FontName.HELVETICA_BOLD
                );

                List<BookingSeat> bookingSeats = booking.getBookingSeats()
                        .stream()
                        .sorted(Comparator.comparing(
                                bs -> bs.getSeat().getSeatNumber()
                        ))
                        .toList();

                BigDecimal totalAmount = BigDecimal.ZERO;
                float y = 500;

                for (BookingSeat bookingSeat : bookingSeats) {

                    var seat = bookingSeat.getSeat();

                    writeLine(
                            content,
                            "Seat: " + seat.getSeatNumber()
                                    + "    Tier: " + seat.getTier().name()
                                    + "    Price: Rs. " + seat.getPrice(),
                            y
                    );

                    totalAmount = totalAmount.add(seat.getPrice());

                    y -= 30;

                    // Start another page if the seat list is very long
                    if (y < 100 && bookingSeats.indexOf(bookingSeat)
                            < bookingSeats.size() - 1) {

                        content.close();

                        page = new PDPage(PDRectangle.A4);
                        document.addPage(page);

                        // This branch is intentionally avoided for the
                        // normal ticket quantity limit of 10.
                        throw new IOException(
                                "Too many seats for a single-page ticket"
                        );
                    }
                }

                // Total and status
                y -= 15;

                writeLine(
                        content,
                        "TOTAL AMOUNT: Rs. " + totalAmount,
                        y,
                        14,
                        Standard14Fonts.FontName.HELVETICA_BOLD
                );

                writeLine(
                        content,
                        "Booking Status: " + booking.getStatus().name(),
                        y - 35
                );

                writeLine(
                        content,
                        "Thank you for choosing SnapSeat!",
                        y - 90
                );
            }

            document.save(output);
            return output.toByteArray();
        }
    }

    private void writeLine(
            PDPageContentStream content,
            String text,
            float y
    ) throws IOException {

        writeLine(
                content,
                text,
                y,
                10,
                Standard14Fonts.FontName.HELVETICA
        );
    }

    private void writeLine(
            PDPageContentStream content,
            String text,
            float y,
            float fontSize,
            Standard14Fonts.FontName fontName
    ) throws IOException {

        content.beginText();

        content.setFont(new PDType1Font(fontName), fontSize);

        content.newLineAtOffset(45, y);

        content.showText(text);

        content.endText();
    }
}
