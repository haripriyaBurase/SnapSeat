
import { useEffect, useRef, useState } from "react";
import "./Navbar.css";

function Navbar({
                    activePage,
                    isLoggedIn,
                    userRole,
                    onNavigate,
                    onLogout,
                    searchQuery,
                    onSearchChange
                }) {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const menuRef = useRef(null);

    const navigate = (page) => {
        onNavigate(page);
        setIsMenuOpen(false);
    };

    const handleLogout = () => {
        onLogout();
        setIsMenuOpen(false);
    };

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleOutsideClick = (event) => {
            if (
                menuRef.current &&
                !menuRef.current.contains(event.target)
            ) {
                setIsMenuOpen(false);
            }
        };

        const handleEscape = (event) => {
            if (event.key === "Escape") {
                setIsMenuOpen(false);
            }
        };

        document.addEventListener("mousedown", handleOutsideClick);
        document.addEventListener("keydown", handleEscape);

        return () => {
            document.removeEventListener("mousedown", handleOutsideClick);
            document.removeEventListener("keydown", handleEscape);
        };
    }, []);

    const categories = [
        { label: "All Events", page: "all-events" },
        { label: "Movies", page: "movies" },
        { label: "Comedy", page: "comedy" },
        { label: "Theatre & Acts", page: "theatre" },
        { label: "Sports", page: "sports" },
        { label: "Other", page: "other" }
    ];

    return (
        <>
            <nav className="navbar">

                {/* BRAND */}
                <div
                    className="nav-brand"
                    onClick={() => navigate("all-events")}
                    role="button"
                    tabIndex={0}
                    aria-label="SnapSeat home"
                    onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            navigate("all-events");
                        }
                    }}
                >
                    <span className="brand-icon">S</span>
                    <span className="brand-name">SnapSeat</span>
                </div>

                {/* SEARCH */}
                <div className="navbar-search">

                    <span className="search-icon">
                        <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            width="19"
                            height="19"
                        >
                            <circle cx="11" cy="11" r="7" />
                            <path d="m20 20-4-4" />
                        </svg>
                    </span>

                    <input
                        type="text"
                        placeholder="Search for movies, shows and events"
                        value={searchQuery}
                        onChange={(e) =>
                            onSearchChange(e.target.value)
                        }
                        aria-label="Search events"
                    />

                </div>

                {/* AUTH AND ACCOUNT */}
                <div className="nav-auth-actions">

                    {isLoggedIn && (
                        <button
                            className="nav-login-button"
                            onClick={handleLogout}
                        >
                            Logout
                        </button>
                    )}

                    {!isLoggedIn && (
                        <>
                            <button
                                className="nav-login-button"
                                onClick={() => navigate("login")}
                            >
                                Login
                            </button>

                            <button
                                className="nav-signup-button"
                                onClick={() => navigate("register")}
                            >
                                Sign Up
                            </button>
                        </>
                    )}

                    {/* ACCOUNT MENU */}
                    {userRole !== "ADMIN" && (
                        <div
                            className="account-menu-wrapper"
                            ref={menuRef}
                        >

                            <button
                                className="menu-toggle"
                                onClick={() =>
                                    setIsMenuOpen(previous => !previous)
                                }
                                aria-label="Toggle account menu"
                                aria-expanded={isMenuOpen}
                                aria-haspopup="true"
                            >
                                <span></span>
                                <span></span>
                                <span></span>
                            </button>

                            {isMenuOpen && (
                                <div className="account-dropdown">

                                    <div className="dropdown-heading">

                                        <svg
                                            className="dropdown-icon"
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth="1.8"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                        >
                                            <circle cx="12" cy="8" r="4" />
                                            <path d="M5 21v-2a7 7 0 0 1 14 0v2" />
                                        </svg>

                                        My Account

                                    </div>

                                    <button
                                        onClick={() => navigate("account")}
                                    >
                                        <svg
                                            className="dropdown-icon"
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth="1.8"
                                        >
                                            <circle cx="12" cy="8" r="4" />
                                            <path d="M5 21v-2a7 7 0 0 1 14 0v2" />
                                        </svg>

                                        Profile
                                    </button>

                                    <button
                                        onClick={() => navigate("bookings")}
                                    >
                                        <svg
                                            className="dropdown-icon"
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth="1.8"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                        >
                                            <path d="M2 9a3 3 0 0 0 0 6v4h20v-4a3 3 0 0 1 0-6V5H2v4Z" />
                                            <path d="M13 5v2M13 11v2M13 17v2" />
                                        </svg>

                                        My Bookings
                                    </button>

                                    <button
                                        onClick={() => navigate("wishlist")}
                                    >
                                        <svg
                                            className="dropdown-icon"
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth="1.8"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                        >
                                            <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />
                                        </svg>

                                        Wishlist
                                    </button>

                                    {!isLoggedIn && (
                                        <>
                                            <div className="dropdown-divider"></div>

                                            <button
                                                onClick={() => navigate("login")}
                                            >
                                                Login
                                            </button>

                                            <button
                                                onClick={() => navigate("register")}
                                            >
                                                Sign Up
                                            </button>
                                        </>
                                    )}

                                </div>
                            )}

                        </div>
                    )}

                </div>

            </nav>

            {/* CATEGORY NAVIGATION */}
            {userRole !== "ADMIN" && (
                <div className="secondary-navbar">

                    {categories.map((category) => (
                        <button
                            key={category.page}
                            className={
                                activePage === category.page ||
                                (
                                    activePage === "home" &&
                                    category.page === "all-events"
                                )
                                    ? "active"
                                    : ""
                            }
                            onClick={() => navigate(category.page)}
                        >
                            {category.label}
                        </button>
                    ))}

                </div>
            )}

        </>
    );
}

export default Navbar;
