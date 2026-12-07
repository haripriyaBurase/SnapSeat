
package com.example.snapseat.event;

import com.example.snapseat.seat.SeatService;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class EventService {

    private static final int TOTAL_THEATRE_SEATS = 100;

    private final EventRepository eventRepository;
    private final SeatService seatService;

    public EventService(
            EventRepository eventRepository,
            SeatService seatService
    ) {
        this.eventRepository = eventRepository;
        this.seatService = seatService;
    }

    @Transactional
    public EventResponse createEvent(CreateEventRequest request) {

        if (request.getTitle() == null ||
                request.getTitle().isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Event title is required"
            );
        }

        if (request.getCategory() == null) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Event category is required"
            );
        }

        if (request.getEventDate() == null) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Event date is required"
            );
        }

        if (request.getVenue() == null ||
                request.getVenue().isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Venue is required"
            );
        }

        Event event = new Event();

        event.setTitle(request.getTitle().trim());
        event.setDescription(request.getDescription());
        event.setCategory(request.getCategory());
        event.setPosterUrl(request.getPosterUrl());
        event.setGenre(request.getGenre());
        event.setLanguage(request.getLanguage());
        event.setDuration(request.getDuration());
        event.setRating(request.getRating());
        event.setEventDate(request.getEventDate());
        event.setVenue(request.getVenue().trim());

        // Every event uses the same 100-seat theatre.
        // Admin-provided totalSeats is intentionally ignored.
        event.setTotalSeats(TOTAL_THEATRE_SEATS);

        // Save event first to generate its database ID.
        Event savedEvent = eventRepository.save(event);

        // Automatically generate the 100-seat layout.
        seatService.generateSeats(savedEvent);

        return convertToResponse(savedEvent);
    }

    // Generate missing seats for an existing event.
    @Transactional
    public int generateSeatsForEvent(Long eventId) {

        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Event not found"
                ));

        event.setTotalSeats(TOTAL_THEATRE_SEATS);

        return seatService.generateSeats(event);
    }

    @Transactional(readOnly = true)
    public List<EventResponse> getAllEvents() {

        return eventRepository.findAllByOrderByEventDateAsc()
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<EventResponse> getEventsByCategory(
            EventCategory category
    ) {

        return eventRepository.findByCategoryOrderByEventDateAsc(category)
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    private EventResponse convertToResponse(Event event) {

        return new EventResponse(
                event.getId(),
                event.getTitle(),
                event.getDescription(),
                event.getCategory(),
                event.getPosterUrl(),
                event.getGenre(),
                event.getLanguage(),
                event.getDuration(),
                event.getRating(),
                event.getEventDate(),
                event.getVenue(),
                event.getTotalSeats()
        );
    }
}
