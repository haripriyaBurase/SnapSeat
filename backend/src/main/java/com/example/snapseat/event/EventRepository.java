
package com.example.snapseat.event;

import org.springframework.data.jpa.repository.JpaRepository;

import java.time.OffsetDateTime;
import java.util.List;

public interface EventRepository extends JpaRepository<Event, Long> {

    // Existing method — preserved
    List<Event> findByEventDateAfter(OffsetDateTime date);

    // Fetch all events belonging to a category
    List<Event> findByCategoryOrderByEventDateAsc(EventCategory category);

    // Fetch all events, ordered by date
    List<Event> findAllByOrderByEventDateAsc();

    // Fetch upcoming events belonging to a category
    List<Event> findByCategoryAndEventDateAfterOrderByEventDateAsc(
            EventCategory category,
            OffsetDateTime date
    );
}
