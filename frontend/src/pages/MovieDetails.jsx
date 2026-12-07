
import { useState } from "react";
import "./MovieDetails.css";


function MovieDetails({ movie, onBack, onBookTickets }) {
    const [selectedLanguage, setSelectedLanguage] = useState("Hindi");
    const [showTicketPopup, setShowTicketPopup] = useState(false);
    const [ticketCount, setTicketCount] = useState(1);


    if (!movie) {
        return <div className="movie-details">Movie not found.</div>;
    }

    return (
        <div className="movie-details">
            <button className="back-button" onClick={onBack}>
                ← Back to Movies
            </button>

            <div className="movie-details-hero">
                <div className="movie-details-poster">
                    <img src={movie.image} alt={movie.title} />
                </div>

                <div className="movie-details-info">
                    <span className="movie-details-tag">
                        {movie.status}
                    </span>

                    <h1>{movie.title}</h1>

                    <div className="movie-details-meta">
                        <span>⭐ {movie.rating}</span>
                        <span>{movie.genre}</span>
                        <span>{movie.duration}</span>
                    </div>

                    <p className="movie-details-description">
                        Experience {movie.title} on the big screen.
                        Get ready for an unforgettable cinematic experience.
                    </p>

                    <div className="language-selector">
                        <h3>Select Language</h3>

                        {["Hindi", "English"].map((language) => (
                            <button
                                key={language}
                                className={
                                    selectedLanguage === language
                                        ? "language-option selected"
                                        : "language-option"
                                }
                                onClick={() => setSelectedLanguage(language)}
                            >
                                {language}
                            </button>
                        ))}
                    </div>

                    <button
                        className="book-tickets-button"
                        onClick={() => setShowTicketPopup(true)}
                    >
                        Book Tickets →
                    </button>
                </div>
            </div>
            {showTicketPopup && (
                <div className="ticket-popup-overlay">
                    <div className="ticket-popup">
                        <button
                            className="ticket-popup-close"
                            onClick={() => setShowTicketPopup(false)}
                        >
                            ×
                        </button>

                        <h2>Select Tickets</h2>
                        <p>How many tickets would you like to book?</p>

                        <div className="ticket-quantity">
                            <button
                                onClick={() =>
                                    setTicketCount(count => Math.max(1, count - 1))
                                }
                                disabled={ticketCount <= 1}
                            >
                                −
                            </button>

                            <span>{ticketCount}</span>

                            <button
                                onClick={() =>
                                    setTicketCount(count => Math.min(10, count + 1))
                                }
                                disabled={ticketCount >= 10}
                            >
                                +
                            </button>
                        </div>

                        <button
                            className="ticket-continue-button"
                            onClick={() => {
                                setShowTicketPopup(false);
                                onBookTickets(ticketCount);
                            }}
                        >
                            Continue to Seat Selection
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}

export default MovieDetails;
