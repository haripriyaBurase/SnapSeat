
package com.example.snapseat.event;

import com.example.snapseat.seat.SeatService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class EventServiceTest {

    private EventRepository er;
    private SeatService ss;
    private EventService es;

    @BeforeEach
    void setUp() {
        er = mock(EventRepository.class);
        ss = mock(SeatService.class);
        es = new EventService(er, ss);
    }

    @Test
    void getAllEventsSuccess() {

        Event e = new Event();
        e.setTitle("Test Movie");
        e.setCategory(EventCategory.MOVIE);

        when(er.findAllByOrderByEventDateAsc())
                .thenReturn(List.of(e));

        List<EventResponse> res = es.getAllEvents();

        assertEquals(1, res.size());
        assertEquals("Test Movie", res.get(0).getTitle());
        assertEquals(EventCategory.MOVIE, res.get(0).getCategory());

        verify(er).findAllByOrderByEventDateAsc();
    }

    @Test
    void getAllEventsEmpty() {

        when(er.findAllByOrderByEventDateAsc())
                .thenReturn(List.of());

        List<EventResponse> res = es.getAllEvents();

        assertTrue(res.isEmpty());

        verify(er).findAllByOrderByEventDateAsc();
    }
}
