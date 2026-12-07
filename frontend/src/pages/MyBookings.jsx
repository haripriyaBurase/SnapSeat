
import { useEffect, useState } from "react";
import "./MyBookings.css";
import {
    getMyBookings,
    downloadTicket
} from "../services/bookingService";

function MyBookings() {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [activeFilter, setActiveFilter] = useState("ALL");

    useEffect(() => {
        const fetchBookings = async () => {
            try {
                setLoading(true);

                const data = await getMyBookings();
                setBookings(data);

            } catch (err) {
                console.error(err);
                setError("Unable to fetch your bookings.");
            } finally {
                setLoading(false);
            }
        };

        fetchBookings();
    }, []);

    const handleDownloadTicket = async (bookingId) => {
        try {
            await downloadTicket(bookingId);
        } catch (error) {
            console.error("Ticket download failed:", error);
            alert(
                "Your ticket may still be generating. Please try again shortly."
            );
        }
    };

    if (loading) {
        return (
            <div className="my-bookings-page">
                <div className="bookings-message">
                    <h2>Loading your bookings...</h2>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="my-bookings-page">
                <div className="bookings-message">
                    <h2>{error}</h2>
                </div>
            </div>
        );
    }

    if (bookings.length === 0) {
        return (
            <div className="my-bookings-page">
                <div className="bookings-header">
                    <h1>My Bookings</h1>
                    <p className="bookings-subtitle">
                        All your movie experiences, in one place.
                    </p>
                </div>

                <div className="no-bookings">
                    <div className="empty-booking-icon">✦</div>
                    <h2>No bookings yet!</h2>
                    <p>
                        You haven't booked any tickets.
                        Explore events and book your first ticket.
                    </p>
                </div>
            </div>
        );
    }

    // Calculate booking summary
    const confirmedBookings = bookings.filter(
        (booking) => booking.status === "CONFIRMED"
    );

    const totalSpent = confirmedBookings.reduce(
        (total, booking) => total + Number(booking.price),
        0
    );

    // Categorize bookings
    const now = new Date();

    const upcomingBookings = confirmedBookings.filter(
        (booking) => new Date(booking.eventDate) > now
    );

    const pastBookings = confirmedBookings.filter(
        (booking) => new Date(booking.eventDate) <= now
    );

    const pendingBookings = bookings.filter(
        (booking) => booking.status === "PENDING"
    );

    // Select bookings according to active filter
    let filteredBookings = bookings;

    if (activeFilter === "UPCOMING") {
        filteredBookings = upcomingBookings;
    } else if (activeFilter === "PAST") {
        filteredBookings = pastBookings;
    } else if (activeFilter === "PENDING") {
        filteredBookings = pendingBookings;
    }

    const filters = [
        { label: "All", value: "ALL" },
        { label: "Upcoming", value: "UPCOMING" },
        { label: "Past", value: "PAST" },
        { label: "Pending", value: "PENDING" }
    ];

    const formatDate = (date) => {
        return new Date(date).toLocaleString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
            hour: "numeric",
            minute: "2-digit"
        });
    };

    return (
        <div className="my-bookings-page">

            {/* Page Heading */}
            <div className="bookings-header">
                <h1>My Bookings</h1>
                <p className="bookings-subtitle">
                    All your movie experiences, in one place.
                </p>
            </div>

            {/* Booking Summary */}
            <div className="booking-summary">

                <div className="summary-card">
                    <div className="summary-card-top">
                        <h3>Total Bookings</h3>
                        <span className="summary-icon">▣</span>
                    </div>
                    <p>{bookings.length}</p>
                </div>

                <div className="summary-card">
                    <div className="summary-card-top">
                        <h3>Confirmed Tickets</h3>
                        <span className="summary-icon">✓</span>
                    </div>
                    <p>{confirmedBookings.length}</p>
                </div>

                <div className="summary-card">
                    <div className="summary-card-top">
                        <h3>Total Spent</h3>
                        <span className="summary-icon">₹</span>
                    </div>
                    <p>₹{totalSpent.toLocaleString("en-IN")}</p>
                </div>

            </div>

            {/* Booking Filters */}
            <div className="booking-section-heading">
                <div>
                    <h2>Your Tickets</h2>
                    <p>Manage and keep track of your bookings.</p>
                </div>
            </div>

            <div className="booking-filters">
                {filters.map((filter) => (
                    <button
                        key={filter.value}
                        onClick={() => setActiveFilter(filter.value)}
                        className={
                            activeFilter === filter.value ? "active" : ""
                        }
                    >
                        {filter.label}
                    </button>
                ))}
            </div>

            {/* Booking Cards */}
            {filteredBookings.length === 0 ? (

                <div className="no-bookings">
                    <h2>
                        No {activeFilter.toLowerCase()} bookings found.
                    </h2>
                    <p>
                        Your bookings will appear here when available.
                    </p>
                </div>

            ) : (

                <div className="booking-grid">

                    {filteredBookings.map((booking) => (

                        <div
                            className="booking-card"
                            key={`${booking.bookingId}-${booking.seatNumber}`}
                        >

                            <div className="booking-card-header">
                                <div>
                                    <span className="booking-label">
                                        MOVIE / EVENT
                                    </span>
                                    <h2>{booking.eventTitle}</h2>
                                </div>

                                <span
                                    className={`booking-status ${
                                        booking.status === "CONFIRMED"
                                            ? "status-confirmed"
                                            : booking.status === "PENDING"
                                                ? "status-pending"
                                                : "status-expired"
                                    }`}
                                >
                                    {booking.status}
                                </span>
                            </div>

                            <div className="booking-venue">
                                <span>⌖</span>
                                {booking.venue}
                            </div>

                            <div className="booking-divider"></div>

                            <div className="booking-details-grid">

                                <div className="booking-detail">
                                    <span>DATE & TIME</span>
                                    <strong>
                                        {formatDate(booking.eventDate)}
                                    </strong>
                                </div>

                                <div className="booking-detail">
                                    <span>SEAT NUMBER</span>
                                    <strong>{booking.seatNumber}</strong>
                                </div>

                                <div className="booking-detail">
                                    <span>SEAT TIER</span>
                                    <strong>{booking.seatTier}</strong>
                                </div>

                                <div className="booking-detail">
                                    <span>BOOKING ID</span>
                                    <strong>#{booking.bookingId}</strong>
                                </div>

                            </div>

                            <div className="booking-divider"></div>

                            <div className="booking-card-footer">
                                <div>
                                    <span>Ticket Price</span>
                                    <strong>
                                        ₹{Number(booking.price).toLocaleString("en-IN")}
                                    </strong>
                                </div>

                                <div className="booking-date">
                                    Booked on {formatDate(booking.bookedAt)}
                                </div>
                            </div>

                            {booking.status === "CONFIRMED" && (
                                <div className="booking-download">
                                    <button
                                        className="download-ticket-btn"
                                        onClick={() => handleDownloadTicket(booking.bookingId)}
                                    >
                                        ↓ Download PDF Ticket
                                    </button>
                                </div>
                            )}

                        </div>

                    ))}

                </div>

            )}

        </div>
    );
}

export default MyBookings;
