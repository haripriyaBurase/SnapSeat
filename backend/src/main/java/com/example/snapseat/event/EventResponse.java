
package com.example.snapseat.event;

import java.time.OffsetDateTime;

public class EventResponse {

    private Long id;
    private String title;
    private String description;
    private EventCategory category;
    private String posterUrl;
    private String genre;
    private String language;
    private String duration;
    private Double rating;
    private OffsetDateTime eventDate;
    private String venue;
    private Integer totalSeats;

    public EventResponse(
            Long id,
            String title,
            String description,
            EventCategory category,
            String posterUrl,
            String genre,
            String language,
            String duration,
            Double rating,
            OffsetDateTime eventDate,
            String venue,
            Integer totalSeats
    ) {
        this.id = id;
        this.title = title;
        this.description = description;
        this.category = category;
        this.posterUrl = posterUrl;
        this.genre = genre;
        this.language = language;
        this.duration = duration;
        this.rating = rating;
        this.eventDate = eventDate;
        this.venue = venue;
        this.totalSeats = totalSeats;
    }

    public Long getId() { return id; }
    public String getTitle() { return title; }
    public String getDescription() { return description; }
    public EventCategory getCategory() { return category; }
    public String getPosterUrl() { return posterUrl; }
    public String getGenre() { return genre; }
    public String getLanguage() { return language; }
    public String getDuration() { return duration; }
    public Double getRating() { return rating; }
    public OffsetDateTime getEventDate() { return eventDate; }
    public String getVenue() { return venue; }
    public Integer getTotalSeats() { return totalSeats; }
}
