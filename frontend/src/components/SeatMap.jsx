
import Seat from "./Seat";
import "./SeatMap.css";

function SeatMap({ seats, onSelect, selectedSeats = [] }) {

    // Sort seats by row letter, then seat number.
    const sortedSeats = [...seats].sort((a, b) => {
        const matchA = a.seatNumber.match(/^([A-J])(\d+)$/i);
        const matchB = b.seatNumber.match(/^([A-J])(\d+)$/i);

        if (!matchA || !matchB) {
            return a.seatNumber.localeCompare(b.seatNumber);
        }

        const rowA = matchA[1].toUpperCase();
        const rowB = matchB[1].toUpperCase();

        if (rowA !== rowB) {
            return rowA.localeCompare(rowB);
        }

        return Number(matchA[2]) - Number(matchB[2]);
    });

    // Group seats by their actual row letter.
    const rows = [];

    for (let i = 0; i < 10; i++) {
        const rowLetter = String.fromCharCode(65 + i);

        const rowSeats = sortedSeats.filter(
            seat => seat.seatNumber.toUpperCase().startsWith(rowLetter)
        );

        if (rowSeats.length > 0) {
            rows.push({
                letter: rowLetter,
                seats: rowSeats
            });
        }
    }

    return (
        <div className="cinema-layout">

            <div className="cinema-heading">
                <h2>Select Your Seats</h2>
                <p>Choose your preferred seats for the movie</p>
            </div>

            {/* Cinema Screen */}
            <div className="cinema-screen-area">
                <div className="cinema-screen"></div>
                <span>SCREEN THIS WAY</span>
            </div>

            {/* Cinema Seat Layout */}
            <div className="cinema-seats-container">

                {rows.map(row => (
                    <div className="cinema-row" key={row.letter}>

                        <span className="row-label">
                            {row.letter}
                        </span>

                        <div
                            className="cinema-seat-grid"
                            style={{
                                display: "grid",
                                gridTemplateColumns: "repeat(10, minmax(0, 1fr))",
                                gap: "10px"
                            }}
                        >
                            {row.seats.map(seat => (
                                <div
                                    className="cinema-seat-cell"
                                    key={seat.id}
                                >
                                    <Seat
                                        seat={seat}
                                        onSelect={onSelect}
                                        selected={selectedSeats.some(
                                            selectedSeat =>
                                                Number(selectedSeat.id) === Number(seat.id)
                                        )}
                                    />
                                </div>
                            ))}
                        </div>

                        <span className="row-label">
                            {row.letter}
                        </span>

                    </div>
                ))}

            </div>

            {/* Seat Legend */}
            <div className="seat-legend">
                <div>
                    <span className="legend-seat available"></span>
                    Available
                </div>

                <div>
                    <span className="legend-seat selected"></span>
                    Selected
                </div>

                <div>
                    <span className="legend-seat locked"></span>
                    Locked
                </div>

                <div>
                    <span className="legend-seat booked"></span>
                    Booked
                </div>
            </div>

        </div>
    );
}

export default SeatMap;
