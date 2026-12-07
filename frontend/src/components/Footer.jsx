
import "./Footer.css";
import { FaInstagram, FaLinkedinIn } from "react-icons/fa";

function Footer({ onNavigate }) {

    const handleNavigation = (page) => {
        onNavigate?.(page);

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    };

    return (
        <footer className="snapseat-footer">

            <div className="footer-main">

                {/* BRAND SECTION */}
                <div className="footer-brand">

                    <div className="footer-logo">
                        <h2>SnapSeat</h2>
                    </div>

                    <p className="footer-tagline">
                        Your seat. Your show. Your moment.
                    </p>

                    <p className="footer-description">
                        Discover unforgettable experiences, explore
                        your favourite events, and book your seats
                        effortlessly with SnapSeat.
                    </p>

                    <div className="footer-socials">
                        <a href="https://www.instagram.com/harri.priya_12/" target="_blank" rel="noopener noreferrer">
                            <FaInstagram />
                        </a>

                        <a href="https://www.linkedin.com/in/haripriya-burase/" target="_blank" rel="noopener noreferrer">
                            <FaLinkedinIn />
                        </a>
                    </div>
                </div>

                {/* EXPLORE */}
                <div className="footer-column">

                    <h3>Explore</h3>

                    <button onClick={() => handleNavigation("all-events")}>
                        All Events
                    </button>

                    <button onClick={() => handleNavigation("movies")}>
                        Movies
                    </button>

                    <button onClick={() => handleNavigation("comedy")}>
                        Comedy
                    </button>

                    <button onClick={() => handleNavigation("theatre")}>
                        Theatre & Acts
                    </button>

                    <button onClick={() => handleNavigation("sports")}>
                        Sports
                    </button>

                    <button onClick={() => handleNavigation("other")}>
                        Other Events
                    </button>

                </div>

                {/* QUICK LINKS */}
                <div className="footer-column">

                    <h3>Quick Links</h3>

                    <button onClick={() => handleNavigation("account")}>
                        My Account
                    </button>

                    <button onClick={() => handleNavigation("bookings")}>
                        My Bookings
                    </button>

                    <button onClick={() => handleNavigation("wishlist")}>
                        My Wishlist
                    </button>

                    <button onClick={() => handleNavigation("all-events")}>
                        Browse Events
                    </button>

                </div>

            </div>

            {/* BOTTOM SECTION */}
            <div className="footer-bottom">

                <p>
                    © {new Date().getFullYear()} SnapSeat.
                    All rights reserved.
                </p>

                <p className="footer-bottom-tagline">
                    Made for the love of experiences.
                </p>

            </div>

        </footer>
    );
}

export default Footer;
