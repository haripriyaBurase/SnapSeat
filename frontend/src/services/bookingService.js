
import api from "./api";

export const reserveSeat = async (seatIds) => {
    const response = await api.post(
        "/api/bookings/reserve",
        seatIds
    );

    return response.data;
};

export const getMyActiveBooking = async () => {
    const response = await api.get("/api/bookings/my-active");

    if (response.status === 204) {
        return null;
    }

    return response.data;
};

export const payForBooking = async (bookingId) => {
    const response = await api.post(
        `/api/bookings/${bookingId}/confirm-payment`
    );

    return response.data;
};

export const getMyBookings = async () => {
    const response = await api.get("/api/bookings/my-bookings");
    return response.data;
};


export const downloadTicket = async (bookingId) => {
    const response = await api.get(
        `/api/bookings/${bookingId}/ticket`,
        {
            responseType: "blob",
        }
    );

    const blob = new Blob(
        [response.data],
        { type: "application/pdf" }
    );

    const url = window.URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = `SnapSeat-Ticket-${bookingId}.pdf`;

    document.body.appendChild(link);
    link.click();

    link.remove();

    window.URL.revokeObjectURL(url);
};