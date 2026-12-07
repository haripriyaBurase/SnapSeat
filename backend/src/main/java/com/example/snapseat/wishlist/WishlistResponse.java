
package com.example.snapseat.wishlist;

import java.time.LocalDateTime;
import java.time.OffsetDateTime;

public class WishlistResponse {

    private Long id;
    private Long eventId;
    private String title;
    private String description;
    private OffsetDateTime eventDate;
    private String venue;
    private Integer totalSeats;
    private LocalDateTime addedAt;

    public WishlistResponse(
            Long id,
            Long eventId,
            String title,
            String description,
            OffsetDateTime eventDate,
            String venue,
            Integer totalSeats,
            LocalDateTime addedAt
    ) {
        this.id = id;
        this.eventId = eventId;
        this.title = title;
        this.description = description;
        this.eventDate = eventDate;
        this.venue = venue;
        this.totalSeats = totalSeats;
        this.addedAt = addedAt;
    }

    public Long getId() {
        return id;
    }

    public Long getEventId() {
        return eventId;
    }

    public String getTitle() {
        return title;
    }

    public String getDescription() {
        return description;
    }

    public OffsetDateTime getEventDate() {
        return eventDate;
    }

    public String getVenue() {
        return venue;
    }

    public Integer getTotalSeats() {
        return totalSeats;
    }

    public LocalDateTime getAddedAt() {
        return addedAt;
    }
}
