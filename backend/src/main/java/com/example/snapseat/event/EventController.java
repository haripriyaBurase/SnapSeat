
package com.example.snapseat.event;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class EventController {

    private final EventService eventService;

    public EventController(EventService eventService) {
        this.eventService = eventService;
    }

    @PostMapping("/admin/events")
    public ResponseEntity<EventResponse> createEvent(
            @RequestBody CreateEventRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(eventService.createEvent(request));
    }

    @GetMapping("/events")
    public List<EventResponse> getEvents(
            @RequestParam(required = false) EventCategory category
    ) {
        if (category == null) {
            return eventService.getAllEvents();
        }

        return eventService.getEventsByCategory(category);
    }

    // Admin endpoint to generate seats for an existing event.
    @PostMapping("/admin/events/{eventId}/generate-seats")
    public ResponseEntity<Map<String, Object>> generateSeats(
            @PathVariable Long eventId
    ) {
        int generated = eventService.generateSeatsForEvent(eventId);

        return ResponseEntity.ok(Map.of(
                "message", "Seat generation completed",
                "generatedSeats", generated
        ));
    }
}
