
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

import { getSeatsByEventId } from "../services/eventService";
import SeatMap from "../components/SeatMap";
import useSeatUpdates from "../hooks/useSeatUpdates";

import {
    reserveSeat,
    getMyActiveBooking,
    payForBooking
} from "../services/bookingService";

import useCountdown from "../hooks/useCountdown";
import "./EventDetails.css";

function EventDetails({ event, eventId, ticketCount = 1, onBack }) {
    const selectedEventId = event?.id ?? eventId;

    const [seats, setSeats] = useState([]);
    const [selectedSeats, setSelectedSeats] = useState([]);
    const [booking, setBooking] = useState(null);

    const [loading, setLoading] = useState(true);
    const [reserving, setReserving] = useState(false);
    const [paying, setPaying] = useState(false);
    const [error, setError] = useState("");
    const [checkoutOpen, setCheckoutOpen] = useState(false);
    const [selectionPopupOpen, setSelectionPopupOpen] = useState(false);

    const { formattedTime, expired } = useCountdown(booking?.lockedUntil);

    useSeatUpdates(selectedEventId, setSeats);

    useEffect(() => {
        if (!selectedEventId) {
            setError("No event selected.");
            setLoading(false);
            return;
        }

        let cancelled = false;

        const initializePage = async () => {
            try {
                setLoading(true);
                setError("");

                setBooking(null);
                setSelectedSeats([]);
                setCheckoutOpen(false);
                setSeats([]);
                setSelectionPopupOpen(false);

                const seatData = await getSeatsByEventId(selectedEventId);

                if (cancelled) return;

                const availableSeats = Array.isArray(seatData) ? seatData : [];
                setSeats(availableSeats);

                const activeBooking = await getMyActiveBooking();

                if (cancelled) return;

                if (
                    activeBooking &&
                    Number(activeBooking.eventId) === Number(selectedEventId)
                ) {
                    setBooking(activeBooking);

                    const activeSeatIds = activeBooking.seatIds || (
                        activeBooking.seatId ? [activeBooking.seatId] : []
                    );

                    const restoredSeats = availableSeats.filter(seat =>
                        activeSeatIds.some(id => Number(id) === Number(seat.id))
                    );

                    setSelectedSeats(restoredSeats);
                    setCheckoutOpen(restoredSeats.length > 0);
                }
            } catch (err) {
                console.error("Failed to initialize event page:", err);

                if (!cancelled) {
                    setError(
                        err.response?.data?.message ||
                        "Unable to load seats or restore your booking."
                    );
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        };

        void initializePage();

        return () => {
            cancelled = true;
        };
    }, [selectedEventId]);

    const totalAmount = selectedSeats.reduce(
        (total, seat) => total + Number(seat.price || 0),
        0
    );


    const handleSeatSelect = (seat) => {
        if (seat.status !== "AVAILABLE" || reserving || paying || booking) {
            return;
        }

        setError("");

        setSelectedSeats(previousSeats => {
            const alreadySelected = previousSeats.some(
                selected => selected.id === seat.id
            );

            if (alreadySelected) {
                const updatedSeats = previousSeats.filter(
                    selected => selected.id !== seat.id
                );

                setSelectionPopupOpen(false);

                return updatedSeats;
            }

            if (previousSeats.length >= ticketCount) {
                setError(`You can select only ${ticketCount} seats.`);
                return previousSeats;
            }

            const updatedSeats = [...previousSeats, seat];

            // Open popup ONLY when all required seats are selected.
            if (updatedSeats.length === ticketCount) {
                setSelectionPopupOpen(true);
            }

            return updatedSeats;
        });
    };


    const handleReserve = async () => {
        if (selectedSeats.length !== ticketCount || reserving) {
            return;
        }

        try {
            setReserving(true);
            setError("");

            const seatIds = selectedSeats.map(seat => seat.id);

            const response = await reserveSeat(seatIds);

            setBooking(response);
            setCheckoutOpen(true);
            setSelectionPopupOpen(false);

            setSeats(previousSeats =>
                previousSeats.map(seat =>
                    seatIds.includes(seat.id)
                        ? { ...seat, status: "LOCKED" }
                        : seat
                )
            );
        } catch (err) {
            console.error("Reservation failed:", err);

            setError(
                err.response?.data?.message ||
                "Unable to reserve these seats. Please try again."
            );
        } finally {
            setReserving(false);
        }
    };

    const handlePayment = async () => {
        if (!booking || booking.status !== "PENDING" || expired || paying) {
            return;
        }

        try {
            setPaying(true);
            setError("");

            const response = await payForBooking(booking.id);

            setBooking({
                ...booking,
                status: response.bookingStatus
            });

            const bookedSeatIds = selectedSeats.map(
                seat => Number(seat.id)
            );

            setSeats(previousSeats =>
                previousSeats.map(seat =>
                    bookedSeatIds.includes(Number(seat.id))
                        ? { ...seat, status: "BOOKED" }
                        : seat
                )
            );

            setSelectedSeats(previousSeats =>
                previousSeats.map(seat => ({
                    ...seat,
                    status: "BOOKED"
                }))
            );
        } catch (err) {
            console.error("Payment failed:", err);

            setError(
                err.response?.data?.message ||
                "Payment failed. Please try again."
            );
        } finally {
            setPaying(false);
        }
    };

    if (loading) {
        return (
            <div className="event-details-page">
                <button onClick={onBack} className="back-button">
                    ← Back to Events
                </button>
                <h2>Loading seats...</h2>
            </div>
        );
    }

    if (!selectedEventId || (error && seats.length === 0)) {
        return (
            <div className="event-details-page">
                <button onClick={onBack} className="back-button">
                    ← Back to Events
                </button>
                <h2>{error || "Event not found."}</h2>
            </div>
        );
    }

    return (
        <div className="event-details-page">
            <button onClick={onBack} className="back-button">
                ← Back to Events
            </button>

            <h1 className="event-movie-title">
                {event?.title || "Select Your Seats"}
            </h1>

            {error && <p style={{ color: "red" }}>{error}</p>}

            {seats.length > 0 ? (
                <SeatMap
                    seats={seats}
                    onSelect={handleSeatSelect}
                    selectedSeats={selectedSeats}
                />
            ) : (
                <p>No seats have been generated for this event.</p>
            )}

            {/* Reopen selection summary if user closes the popup */}

            {selectedSeats.length > 0 && !booking && !selectionPopupOpen && (
                <button
                    className="review-seats-button"
                    onClick={() => setSelectionPopupOpen(true)}
                >
                    Review Selected Seats · {selectedSeats.length}
                </button>
            )}

            {/* STEP 1: Selected seats popup */}

            {selectionPopupOpen &&
                selectedSeats.length > 0 &&
                !booking &&
                createPortal(
                    <div className="checkout-overlay">
                        <div className="checkout-modal selection-modal">

                            <button
                                className="checkout-close"
                                onClick={() => setSelectionPopupOpen(false)}
                            >
                                ×
                            </button>

                            <h2>Your Selected Seats</h2>

                            <p>
                                {selectedSeats.length} of {ticketCount} tickets selected
                            </p>

                            <div className="selected-seat-details">
                                {selectedSeats.map(seat => (
                                    <div key={seat.id} className="selected-seat-item">
                                        <span>
                                            Seat {seat.seatNumber} ({seat.tier})
                                        </span>
                                        <strong>₹{seat.price}</strong>
                                    </div>
                                ))}
                            </div>

                            <div className="checkout-total">
                                <span>Total Amount</span>
                                <strong>₹{totalAmount}</strong>
                            </div>

                            <button
                                className="continue-checkout-button"
                                onClick={handleReserve}
                                disabled={reserving || selectedSeats.length !== ticketCount}
                            >
                                {reserving ? "Reserving Seats..." : "Continue to Checkout"}
                            </button>

                            <button
                                className="change-seats-button"
                                onClick={() => setSelectionPopupOpen(false)}
                            >
                                Change Seats
                            </button>

                        </div>
                    </div>,
                    document.body
                )}

            {/* STEP 2: Payment popup */}

            {booking && checkoutOpen &&
                createPortal(
                    <div
                        className="checkout-overlay"
                        onClick={e => {
                            if (e.target === e.currentTarget) {
                                setCheckoutOpen(false);
                            }
                        }}
                    >
                        <div className="checkout-modal">
                            <button
                                className="checkout-close"
                                onClick={() => setCheckoutOpen(false)}
                            >
                                ×
                            </button>

                            <h2>
                                {booking.status === "CONFIRMED"
                                    ? "Booking Confirmed!"
                                    : "Checkout"}
                            </h2>

                            <h3>Booking ID: {booking.id}</h3>

                            <h3>Selected Seats</h3>

                            {selectedSeats.map(seat => (
                                <p key={seat.id}>
                                    {seat.seatNumber} — ₹{seat.price} ({seat.tier})
                                </p>
                            ))}

                            <h3>Total: ₹{totalAmount}</h3>

                            {booking.status === "PENDING" && (
                                <>
                                    <p>Seats reserved successfully!</p>
                                    <h3>Time remaining: {formattedTime}</h3>

                                    {expired ? (
                                        <p>Your reservation has expired.</p>
                                    ) : (
                                        <button
                                            onClick={handlePayment}
                                            disabled={paying}
                                        >
                                            {paying
                                                ? "Processing Payment..."
                                                : `Pay Now - ₹${totalAmount}`}
                                        </button>
                                    )}
                                </>
                            )}

                            {booking.status === "CONFIRMED" && (
                                <div>
                                    <h3>Payment Successful!</h3>
                                    <p>Your tickets have been booked successfully.</p>
                                </div>
                            )}
                        </div>
                    </div>,
                    document.body
                )}
        </div>
    );
}

export default EventDetails;
