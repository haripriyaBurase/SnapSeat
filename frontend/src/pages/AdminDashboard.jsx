
import { useEffect, useState, useCallback } from "react";
import { getAdminAnalytics } from "../services/adminApi";
import api from "../services/api";
import "./AdminDashboard.css";

function AdminDashboard({ searchQuery = "" }) {
    const [analytics, setAnalytics] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [activeSection, setActiveSection] = useState("all-events");

    const [creatingEvent, setCreatingEvent] = useState(false);
    const [createError, setCreateError] = useState("");
    const [createSuccess, setCreateSuccess] = useState("");

    const [eventForm, setEventForm] = useState({
        title: "",
        description: "",
        category: "MOVIE",
        posterUrl: "",
        genre: "",
        language: "English",
        duration: "",
        eventDate: "",
        venue: "Pune Convention Centre"
    });

    const fetchAnalytics = useCallback(async () => {
        try {
            const data = await getAdminAnalytics();

            setAnalytics(Array.isArray(data) ? data : []);
            setError("");
        } catch (err) {
            console.error("Failed to fetch admin analytics:", err);
            setError("Unable to load dashboard analytics.");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchAnalytics();
    }, [fetchAnalytics]);

    const totalTickets = analytics.reduce(
        (sum, event) => sum + Number(event.ticketsSold || 0),
        0
    );

    const totalRevenue = analytics.reduce(
        (sum, event) => sum + Number(event.revenue || 0),
        0
    );

    const totalSeats = analytics.reduce(
        (sum, event) => sum + Number(event.totalSeats || 0),
        0
    );

    const occupiedSeats = analytics.reduce(
        (sum, event) => sum + Number(event.occupiedSeats || 0),
        0
    );

    const occupancyRate =
        totalSeats === 0 ? 0 : (occupiedSeats / totalSeats) * 100;

    const filteredAnalytics = analytics.filter((event) => {
        const query = searchQuery.toLowerCase().trim();

        if (!query) return true;

        return (
            event.eventName?.toLowerCase().includes(query) ||
            event.movieName?.toLowerCase().includes(query) ||
            event.title?.toLowerCase().includes(query)
        );
    });

    const filteredActiveEvents = filteredAnalytics.filter(
        (event) =>
            event.isActive === true ||
            String(event.status || "").toUpperCase() === "ACTIVE"
    );

    const formatCurrency = (amount) =>
        `₹${Number(amount || 0).toLocaleString("en-IN")}`;

    const getOccupancy = (event) => {
        if (event.occupancyRate !== undefined && event.occupancyRate !== null) {
            return Number(event.occupancyRate).toFixed(1);
        }

        const seats = Number(event.totalSeats || 0);
        const occupied = Number(event.occupiedSeats || 0);

        return seats === 0 ? "0.0" : ((occupied / seats) * 100).toFixed(1);
    };

    const handleFormChange = (e) => {
        const { name, value } = e.target;

        setEventForm((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    const handleCreateEvent = async (e) => {
        e.preventDefault();

        setCreatingEvent(true);
        setCreateError("");
        setCreateSuccess("");

        try {
            if (!eventForm.eventDate) {
                setCreateError("Please select an event date and time.");
                return;
            }

            const eventDate = new Date(eventForm.eventDate);

            if (Number.isNaN(eventDate.getTime())) {
                setCreateError("Please enter a valid event date.");
                return;
            }

            const payload = {
                title: eventForm.title.trim(),
                description: eventForm.description.trim(),
                category: eventForm.category,
                posterUrl: eventForm.posterUrl.trim() || null,
                genre: eventForm.genre.trim() || null,
                language: eventForm.language.trim() || null,
                duration: eventForm.duration.trim() || null,
                rating: null,
                eventDate: eventDate.toISOString(),
                venue: eventForm.venue.trim(),
                totalSeats: 100
            };

            await api.post("/api/admin/events", payload);

            setCreateSuccess(
                "Event created successfully! Its 100 seats have been generated."
            );

            setEventForm({
                title: "",
                description: "",
                category: "MOVIE",
                posterUrl: "",
                genre: "",
                language: "English",
                duration: "",
                eventDate: "",
                venue: "Pune Convention Centre"
            });

            await fetchAnalytics();

        } catch (err) {
            console.error("Failed to create event:", err);

            setCreateError(
                err.response?.data?.message ||
                err.response?.data?.detail ||
                "Unable to create event. Please check the details and try again."
            );
        } finally {
            setCreatingEvent(false);
        }
    };

    const renderEventsTable = (events) => (
        <div className="admin-table-wrapper">
            <table>
                <thead>
                <tr>
                    <th>Event</th>
                    <th>Tickets Sold</th>
                    <th>Revenue</th>
                    <th>Available Seats</th>
                    <th>Occupancy</th>
                </tr>
                </thead>

                <tbody>
                {events.map((event) => (
                    <tr key={event.eventId}>
                        <td className="admin-event-name">
                            {event.eventName || event.movieName || event.title}
                        </td>
                        <td>{event.ticketsSold}</td>
                        <td>{formatCurrency(event.revenue)}</td>
                        <td>{event.availableSeats}</td>
                        <td>{getOccupancy(event)}%</td>
                    </tr>
                ))}
                </tbody>
            </table>

            {events.length === 0 && (
                <div className="admin-empty-state">
                    <h3>No events found</h3>
                    <p>There are currently no events to display here.</p>
                </div>
            )}
        </div>
    );

    const renderAddEventForm = () => (
        <section className="admin-content-section">
            <div className="admin-section-heading">
                <div>
                    <h2>Add New Event</h2>
                    <p>Create a movie or event for SnapSeat users.</p>
                </div>
            </div>

            <form className="admin-event-form" onSubmit={handleCreateEvent}>
                <div className="admin-form-grid">
                    <div className="admin-form-group">
                        <label htmlFor="event-title">Event Title *</label>
                        <input
                            id="event-title"
                            name="title"
                            value={eventForm.title}
                            onChange={handleFormChange}
                            placeholder="Enter event title"
                            required
                        />
                    </div>

                    <div className="admin-form-group">
                        <label htmlFor="event-category">Category *</label>
                        <select
                            id="event-category"
                            name="category"
                            value={eventForm.category}
                            onChange={handleFormChange}
                            required
                        >
                            <option value="MOVIE">Movie</option>
                            <option value="COMEDY">Comedy</option>
                            <option value="THEATRE">Theatre</option>
                            <option value="SPORTS">Sports</option>
                            <option value="OTHER">Other</option>
                        </select>
                    </div>

                    <div className="admin-form-group">
                        <label htmlFor="event-language">Language</label>
                        <input
                            id="event-language"
                            name="language"
                            value={eventForm.language}
                            onChange={handleFormChange}
                            placeholder="e.g. English"
                        />
                    </div>

                    <div className="admin-form-group">
                        <label htmlFor="event-genre">Genre</label>
                        <input
                            id="event-genre"
                            name="genre"
                            value={eventForm.genre}
                            onChange={handleFormChange}
                            placeholder="e.g. Action, Adventure"
                        />
                    </div>

                    <div className="admin-form-group">
                        <label htmlFor="event-duration">Duration</label>
                        <input
                            id="event-duration"
                            name="duration"
                            value={eventForm.duration}
                            onChange={handleFormChange}
                            placeholder="e.g. 2h 30m"
                        />
                    </div>

                    <div className="admin-form-group">
                        <label htmlFor="event-date">Event Date and Time *</label>
                        <input
                            id="event-date"
                            name="eventDate"
                            type="datetime-local"
                            value={eventForm.eventDate}
                            onChange={handleFormChange}
                            required
                        />
                    </div>

                    <div className="admin-form-group">
                        <label htmlFor="event-venue">Venue *</label>
                        <input
                            id="event-venue"
                            name="venue"
                            value={eventForm.venue}
                            onChange={handleFormChange}
                            placeholder="Enter venue"
                            required
                        />
                    </div>

                    <div className="admin-form-group">
                        <label htmlFor="event-poster">Poster URL</label>
                        <input
                            id="event-poster"
                            name="posterUrl"
                            type="url"
                            value={eventForm.posterUrl}
                            onChange={handleFormChange}
                            placeholder="https://example.com/poster.jpg"
                        />
                    </div>
                </div>

                <div className="admin-form-group">
                    <label htmlFor="event-description">Description</label>
                    <textarea
                        id="event-description"
                        name="description"
                        value={eventForm.description}
                        onChange={handleFormChange}
                        placeholder="Write a description for this event..."
                        rows="5"
                    />
                </div>

                <div className="admin-seat-info">
                    <div>
                        <strong>Automatic Theatre Seating</strong>
                        <p>
                            100 seats will be generated automatically for
                            every event.
                        </p>
                    </div>

                    <div className="admin-seat-info-count">
                        10 × 10
                        <span>100 Seats</span>
                    </div>
                </div>

                {createError && (
                    <div className="admin-form-error">
                        {createError}
                    </div>
                )}

                {createSuccess && (
                    <div className="admin-form-success">
                        {createSuccess}
                    </div>
                )}

                <div className="admin-form-actions">
                    <button
                        type="button"
                        className="admin-cancel-button"
                        onClick={() => {
                            setActiveSection("all-events");
                            setCreateError("");
                            setCreateSuccess("");
                        }}
                    >
                        Cancel
                    </button>

                    <button
                        type="submit"
                        className="admin-create-button"
                        disabled={creatingEvent}
                    >
                        {creatingEvent ? "Creating Event..." : "+ Create Event"}
                    </button>
                </div>
            </form>
        </section>
    );

    const renderContent = () => {
        if (loading) {
            return (
                <div className="admin-message">
                    <div className="admin-loader"></div>
                    <p>Loading dashboard...</p>
                </div>
            );
        }

        if (error && activeSection !== "add-event") {
            return (
                <div className="admin-message admin-error">
                    <h3>Something went wrong</h3>
                    <p>{error}</p>
                    <button onClick={fetchAnalytics}>Try Again</button>
                </div>
            );
        }

        switch (activeSection) {
            case "add-event":
                return renderAddEventForm();

            case "all-events":
                return (
                    <section className="admin-content-section">
                        <div className="admin-section-heading">
                            <div>
                                <h2>All Events</h2>
                                <p>View and monitor all your events.</p>
                            </div>

                            <span className="admin-count">
                                {filteredAnalytics.length} Events
                            </span>
                        </div>

                        {renderEventsTable(filteredAnalytics)}
                    </section>
                );

            case "active-events":
                return (
                    <section className="admin-content-section">
                        <div className="admin-section-heading">
                            <div>
                                <h2>Active Events</h2>
                                <p>View events currently marked as active.</p>
                            </div>

                            <span className="admin-count">
                                {filteredActiveEvents.length} Active
                            </span>
                        </div>

                        {filteredActiveEvents.length > 0 ? (
                            renderEventsTable(filteredActiveEvents)
                        ) : (
                            <div className="admin-empty-state">
                                <h3>No active events available</h3>
                                <p>
                                    No events were marked as active by the
                                    backend. The API needs to return
                                    <strong> isActive: true </strong>
                                    or
                                    <strong> status: "ACTIVE" </strong>
                                    for an event to appear here.
                                </p>
                            </div>
                        )}
                    </section>
                );

            case "analytics":
                return (
                    <section className="admin-content-section">
                        <div className="admin-section-heading">
                            <div>
                                <h2>Analytics Overview</h2>
                                <p>
                                    Monitor your ticket sales and event
                                    performance.
                                </p>
                            </div>
                        </div>

                        <div className="admin-stats">
                            <div className="stat-card">
                                <div className="stat-icon pink">
                                    <span>🎟</span>
                                </div>
                                <h3>Total Tickets Sold</h3>
                                <h2>{totalTickets.toLocaleString("en-IN")}</h2>
                            </div>

                            <div className="stat-card">
                                <div className="stat-icon peach">
                                    <span>₹</span>
                                </div>
                                <h3>Total Revenue</h3>
                                <h2>{formatCurrency(totalRevenue)}</h2>
                            </div>

                            <div className="stat-card">
                                <div className="stat-icon lavender">
                                    <span>▣</span>
                                </div>
                                <h3>Total Events</h3>
                                <h2>{analytics.length}</h2>
                            </div>

                            <div className="stat-card">
                                <div className="stat-icon green">
                                    <span>↗</span>
                                </div>
                                <h3>Overall Occupancy</h3>
                                <h2>{occupancyRate.toFixed(1)}%</h2>
                            </div>
                        </div>

                        <div className="admin-events">
                            <h3>Event Performance</h3>
                            {renderEventsTable(filteredAnalytics)}
                        </div>
                    </section>
                );

            default:
                return null;
        }
    };

    const navigationItems = [
        {
            id: "all-events",
            label: "All Events",
            icon: "▦"
        },
        {
            id: "add-event",
            label: "Add Event",
            icon: "+"
        },
        {
            id: "active-events",
            label: "Active Events",
            icon: "◷"
        },
        {
            id: "analytics",
            label: "Analytics",
            icon: "▥"
        }
    ];

    return (
        <div className="admin-layout">
            <aside className="admin-sidebar">
                <div className="admin-profile">
                    <div className="admin-avatar">A</div>

                    <div className="admin-profile-info">
                        <h3>Alex</h3>
                        <p>Administrator</p>
                    </div>
                </div>

                <div className="admin-sidebar-label">
                    MANAGEMENT
                </div>

                <nav className="admin-sidebar-nav">
                    {navigationItems.map((item) => (
                        <button
                            key={item.id}
                            className={`admin-nav-item ${
                                activeSection === item.id ? "active" : ""
                            }`}
                            onClick={() => {
                                setActiveSection(item.id);
                                setCreateError("");
                                setCreateSuccess("");
                            }}
                        >
                            <span className="admin-nav-icon">
                                {item.icon}
                            </span>
                            <span>{item.label}</span>
                        </button>
                    ))}
                </nav>

                <div className="admin-sidebar-footer">
                    <div className="admin-sidebar-footer-line"></div>
                    <p>SNAPSEAT ADMIN PANEL</p>
                    <span>Manage your platform</span>
                </div>
            </aside>

            <main className="admin-main">
                <div className="admin-main-content">
                    {renderContent()}
                </div>
            </main>
        </div>
    );
}

export default AdminDashboard;
