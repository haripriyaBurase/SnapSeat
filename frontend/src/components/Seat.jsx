
function Seat({ seat, onSelect, selected = false }) {
    const getSeatColor = () => {
        switch (seat.status) {
            case "BOOKED":
                return "#ef4444";

            case "LOCKED":
                return "#737373";

            case "AVAILABLE":
                return selected ? "#2563eb" : "#22c55e";

            default:
                return "#d1d5db";
        }
    };

    return (
        <button
            type="button"
            className={`seat-button ${
                selected && seat.status === "AVAILABLE" ? "seat-selected" : ""
            }`}
            onClick={() => onSelect(seat)}
            disabled={seat.status !== "AVAILABLE"}
            aria-pressed={selected}
            title={`${seat.seatNumber} - ${seat.status}`}
            style={{
                backgroundColor: getSeatColor(),
                color: "white",
                cursor: seat.status === "AVAILABLE" ? "pointer" : "not-allowed",
                outline:
                    selected && seat.status === "AVAILABLE"
                        ? "3px solid #93c5fd"
                        : "none",
                outlineOffset: "2px"
            }}
        >
            {seat.seatNumber}
        </button>
    );
}

export default Seat;
