
import { useEffect, useState } from "react";
import {
    getAllEvents,
    getEventsByCategory
} from "../services/eventService";

import "./Home.css";

const banners = [
    {
        title: "BIG SCREEN. BIGGER MOMENTS.",
        subtitle: "Your next unforgettable movie experience starts here.",
        image: "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=1800"
    },
    {
        title: "FEEL EVERY MOMENT.",
        subtitle: "Discover stories worth watching on the big screen.",
        image: "https://images.unsplash.com/photo-1440404653325-ab127d49abc1?w=1800"
    },
    {
        title: "YOUR SEAT. YOUR STORY.",
        subtitle: "Find your favourite movie and book your seats.",
        image: "https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?w=1800"
    },
    {
        title: "MOVIE NIGHTS MADE BETTER.",
        subtitle: "Choose your movie. Choose your seat. Enjoy the show.",
        image: "https://images.unsplash.com/photo-1478720568477-152d9b164e26?w=1800"
    }
];

const categoryNames = {
    MOVIE: "Movies",
    COMEDY: "Comedy",
    THEATRE: "Theatre & Acts",
    SPORTS: "Sports",
    OTHER: "Other Events"
};

function Home({
                  onEventSelect,
                  searchQuery = "",
                  category = null
              }) {
    const [activeBanner, setActiveBanner] = useState(0);
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchEvents = async () => {
            try {
                setLoading(true);
                setError("");

                const response = category
                    ? await getEventsByCategory(category)
                    : await getAllEvents();

                const formattedEvents = response.map((event) => {
                    const eventDate = event.eventDate
                        ? new Date(event.eventDate)
                        : null;

                    const now = new Date();

                    const validDate =
                        eventDate && !Number.isNaN(eventDate.getTime());

                    return {
                        ...event,
                        genre: event.genre || categoryNames[event.category] || event.category || "EVENT",
                        rating: event.rating ?? "TBA",
                        language: event.language || "Not specified",
                        duration: event.duration || "TBA",

                        releaseDate: validDate
                            ? eventDate.toLocaleDateString("en-GB", {
                                day: "2-digit",
                                month: "short",
                                year: "numeric"
                            }).toUpperCase()
                            : "DATE TBA",

                        status: validDate
                            ? eventDate > now
                                ? "COMING SOON"
                                : "NOW SHOWING"
                            : "COMING SOON",

                        image:
                            event.posterUrl ||
                            event.imageUrl ||
                            "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=900"
                    };
                });

                setEvents(formattedEvents);

            } catch (err) {
                console.error("Failed to fetch events:", err);
                setError("Unable to load events. Please try again later.");
            } finally {
                setLoading(false);
            }
        };

        fetchEvents();
    }, [category]);

    const query = searchQuery.toLowerCase().trim();

    const filteredEvents = events.filter((event) =>
        (event.title || "").toLowerCase().includes(query) ||
        (event.genre || "").toLowerCase().includes(query) ||
        (event.language || "").toLowerCase().includes(query) ||
        (event.status || "").toLowerCase().includes(query) ||
        (event.category || "").toLowerCase().includes(query)
    );

    const nowShowingEvents = filteredEvents.filter(
        (event) => event.status === "NOW SHOWING"
    );

    const upcomingEvents = filteredEvents.filter(
        (event) => event.status === "COMING SOON"
    );

    const pageTitle = category
        ? categoryNames[category] || "Events"
        : "All Events";

    const changeBanner = (direction) => {
        setActiveBanner((current) =>
            (current + direction + banners.length) % banners.length
        );
    };

    const renderEventCard = (event) => (
        <article className="movie-card" key={event.id}>
            <div className="movie-poster-wrapper">
                <img
                    src={event.image}
                    alt={event.title}
                    className="movie-poster"
                />

                <span
                    className={`movie-status ${
                        event.status === "NOW SHOWING"
                            ? "status-now"
                            : "status-upcoming"
                    }`}
                >
                    {event.status}
                </span>

                {event.rating !== "TBA" && (
                    <span className="movie-rating">
                        ★ {event.rating}/10
                    </span>
                )}
            </div>

            <div className="movie-info">
                <h3>{event.title}</h3>

                <p className="movie-genre">
                    {event.genre}
                </p>

                <div className="movie-meta">
                    <span>{event.language}</span>
                    <span>•</span>
                    <span>{event.releaseDate}</span>
                </div>

                <button
                    className={`movie-action ${
                        event.status === "COMING SOON"
                            ? "coming-soon-button"
                            : ""
                    }`}
                    disabled={event.status !== "NOW SHOWING"}
                    onClick={() => onEventSelect(event)}
                >
                    {event.status === "NOW SHOWING"
                        ? "Book Tickets"
                        : "Coming Soon"}
                </button>
            </div>
        </article>
    );

    if (loading) {
        return (
            <main className="home-page">
                <p className="loading-message">
                    Loading {pageTitle.toLowerCase()}...
                </p>
            </main>
        );
    }

    if (error) {
        return (
            <main className="home-page">
                <p className="error-message">{error}</p>
            </main>
        );
    }

    // SEARCH RESULTS
    if (query) {
        return (
            <main className="home-page">
                <div className="search-results-heading">
                    <h1>Search Results</h1>
                    <p>
                        {filteredEvents.length} event(s) found for "{searchQuery}"
                    </p>
                </div>

                {filteredEvents.length > 0 ? (
                    <div className="movies-grid">
                        {filteredEvents.map(renderEventCard)}
                    </div>
                ) : (
                    <div className="no-search-results">
                        <h2>No events found</h2>
                        <p>
                            We couldn't find any events matching
                            "{searchQuery}". Try another search.
                        </p>
                    </div>
                )}
            </main>
        );
    }

    return (
        <main className="home-page">

            {/* Movie banner - shown only on Movies page */}
            {category === null && (
                <section className="banner-carousel">
                    <img
                        key={activeBanner}
                        src={banners[activeBanner].image}
                        alt="SnapSeat promotional banner"
                        className="banner-image"
                    />

                    <div className="banner-overlay">
                        <div className="banner-content">
                            <p>WELCOME TO SNAPSEAT</p>
                            <h1>{banners[activeBanner].title}</h1>
                            <span>{banners[activeBanner].subtitle}</span>
                        </div>
                    </div>

                    <button
                        className="banner-arrow banner-prev"
                        onClick={() => changeBanner(-1)}
                        aria-label="Previous banner"
                    >
                        &#10094;
                    </button>

                    <button
                        className="banner-arrow banner-next"
                        onClick={() => changeBanner(1)}
                        aria-label="Next banner"
                    >
                        &#10095;
                    </button>

                    <div className="banner-dots">
                        {banners.map((banner, index) => (
                            <button
                                key={index}
                                className={`banner-dot ${
                                    activeBanner === index ? "active" : ""
                                }`}
                                onClick={() => setActiveBanner(index)}
                                aria-label={`Show banner ${index + 1}`}
                            />
                        ))}
                    </div>
                </section>
            )}

            {/* Category heading */}
            <section className="movies-section">


                {filteredEvents.length === 0 ? (
                    <div className="no-search-results">
                        <h2>No events available yet</h2>
                        <p>
                            Check back soon for new {pageTitle.toLowerCase()}.
                        </p>
                    </div>
                ) : (
                    <>
                        {nowShowingEvents.length > 0 && (
                            <section className="movies-section">
                                <h2>
                                    {category === "MOVIE"
                                        ? "Now Showing"
                                        : "Available Events"}
                                </h2>

                                <div className="movies-grid">
                                    {nowShowingEvents.map(renderEventCard)}
                                </div>
                            </section>
                        )}

                        {upcomingEvents.length > 0 && (
                            <section className="movies-section">
                                <h2>Coming Soon</h2>

                                <div className="movies-grid">
                                    {upcomingEvents.map(renderEventCard)}
                                </div>
                            </section>
                        )}
                    </>
                )}
            </section>
        </main>
    );
}

export default Home;
