
import { useState } from "react";

import Home from "./pages/Home";
import MovieDetails from "./pages/MovieDetails";
import EventDetails from "./pages/EventDetails";
import MyBookings from "./pages/MyBookings";
import AdminDashboard from "./pages/AdminDashboard";
import Auth from "./pages/Auth";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

import "./App.css";

function App() {
    const [userRole, setUserRole] = useState(
        localStorage.getItem("userRole") || "USER"
    );

    const [isLoggedIn, setIsLoggedIn] = useState(
        Boolean(localStorage.getItem("token"))
    );

    const [activePage, setActivePage] = useState(() => {
        const token = localStorage.getItem("token");
        const role = localStorage.getItem("userRole");

        return token && role === "ADMIN" ? "admin" : "all-events";
    });

    const [selectedMovie, setSelectedMovie] = useState(null);
    const [searchQuery, setSearchQuery] = useState("");
    const [ticketCount, setTicketCount] = useState(1);
    const [returnPage, setReturnPage] = useState("all-events");
    const [pendingBooking, setPendingBooking] = useState(false);

    // SELECT EVENT
    const handleMovieSelect = (movie) => {
        if (isLoggedIn && userRole === "ADMIN") {
            setActivePage("admin");
            return;
        }

        setReturnPage(activePage === "home" ? "all-events" : activePage);
        setSelectedMovie(movie);
        setActivePage("movie-details");

        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    // BOOK TICKETS
    // BOOK TICKETS
    const handleBookTickets = (count) => {
        setTicketCount(count);

        if (!localStorage.getItem("token")) {
            setPendingBooking(true);
            setActivePage("login");
            window.scrollTo({ top: 0, behavior: "smooth" });
            return;
        }

        if (userRole === "ADMIN") {
            setActivePage("admin");
            return;
        }

        if (!selectedMovie?.id) {
            return;
        }

        setPendingBooking(false);
        setActivePage("event");
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    // NAVIGATION
    const handleNavigate = (page) => {
        if (page === "home") {
            page = "all-events";
        }

        if (isLoggedIn && userRole === "ADMIN" && page !== "admin") {
            setActivePage("admin");
            return;
        }

        if (page === "admin" && (!isLoggedIn || userRole !== "ADMIN")) {
            setActivePage("all-events");
            return;
        }

        if (page === "bookings" && !isLoggedIn) {
            setActivePage("login");
            return;
        }

        setActivePage(page);
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    // LOGIN SUCCESS
    const handleLoginSuccess = (role) => {
        setIsLoggedIn(true);
        setUserRole(role);

        localStorage.setItem("userRole", role);

        if (role === "ADMIN") {
            setPendingBooking(false);
            setActivePage("admin");
        } else if (pendingBooking && selectedMovie?.id) {
            // Continue the booking after successful login
            setPendingBooking(false);
            setActivePage("event");
        } else {
            setActivePage("all-events");
        }

        setSearchQuery("");

        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    // LOGOUT
    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("userRole");

        setIsLoggedIn(false);
        setUserRole("USER");
        setActivePage("all-events");
        setSearchQuery("");
        setSelectedMovie(null);

        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    // REUSABLE EVENT LISTING
    const renderEventListing = (category) => (
        <Home
            key={category || "ALL"}
            category={category}
            onEventSelect={handleMovieSelect}
            searchQuery={searchQuery}
        />
    );

    // PAGE RENDERING
    const renderPage = () => {
        if (isLoggedIn && userRole === "ADMIN" && activePage !== "admin") {
            return <AdminDashboard searchQuery={searchQuery} />;
        }

        if (activePage === "admin" && (!isLoggedIn || userRole !== "ADMIN")) {
            return renderEventListing(null);
        }

        switch (activePage) {
            case "home":
            case "all-events":
                return renderEventListing(null);

            case "movies":
                return renderEventListing("MOVIE");

            case "comedy":
                return renderEventListing("COMEDY");

            case "theatre":
                return renderEventListing("THEATRE");

            case "sports":
                return renderEventListing("SPORTS");

            case "other":
                return renderEventListing("OTHER");

            case "movie-details":
                return (
                    <MovieDetails
                        movie={selectedMovie}
                        onBack={() => handleNavigate(returnPage)}
                        onBookTickets={handleBookTickets}
                    />
                );

            case "event":
                return selectedMovie?.id ? (
                    <EventDetails
                        event={selectedMovie}
                        eventId={selectedMovie.id}
                        ticketCount={ticketCount}
                        onBack={() => setActivePage("movie-details")}
                    />
                ) : (
                    renderEventListing(null)
                );

            case "bookings":
                return isLoggedIn && userRole === "USER" ? (
                    <MyBookings />
                ) : (
                    <Auth
                        initialMode="login"
                        onLoginSuccess={handleLoginSuccess}
                    />
                );

            case "admin":
                return (
                    <AdminDashboard searchQuery={searchQuery} />
                );

            case "login":
                return (
                    <Auth
                        initialMode="login"
                        onLoginSuccess={handleLoginSuccess}
                    />
                );

            case "register":
                return (
                    <Auth
                        initialMode="signup"
                        onLoginSuccess={handleLoginSuccess}
                    />
                );

            case "account":
                return (
                    <div className="simple-page">
                        <h1>My Account</h1>
                        <p>Your profile and account settings will appear here.</p>
                    </div>
                );

            case "wishlist":
                return (
                    <div className="simple-page">
                        <h1>My Wishlist</h1>
                        <p>Your favourite events will appear here.</p>
                    </div>
                );

            default:
                return renderEventListing(null);
        }
    };

    return (
        <div className="app-container">

            <Navbar
                activePage={activePage}
                isLoggedIn={isLoggedIn}
                userRole={userRole}
                onNavigate={handleNavigate}
                onLogout={handleLogout}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
            />

            <div className="page-content">
                {renderPage()}
            </div>

            {userRole !== "ADMIN" && (
                <Footer onNavigate={handleNavigate} />
            )}

        </div>
    );
}

export default App;
