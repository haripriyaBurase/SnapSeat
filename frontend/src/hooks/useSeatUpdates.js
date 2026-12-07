
import { useEffect } from "react";
import SockJS from "sockjs-client";
import { Client } from "@stomp/stompjs";

function useSeatUpdates(eventId, setSeats) {
    useEffect(() => {
        if (!eventId) return;

        const wsUrl = import.meta.env.VITE_WS_URL;

        if (!wsUrl || !/^https?:\/\//.test(wsUrl)) {
            console.error("Invalid VITE_WS_URL:", wsUrl);
            return;
        }

        const client = new Client({
            webSocketFactory: () => new SockJS(wsUrl),

            reconnectDelay: 5000,

            onConnect: () => {
                console.log("WebSocket connected!");

                client.subscribe(
                    `/topic/events/${eventId}/seats`,
                    message => {
                        try {
                            const update = JSON.parse(message.body);

                            setSeats(currentSeats =>
                                currentSeats.map(seat =>
                                    Number(seat.id) === Number(update.seatId)
                                        ? { ...seat, status: update.status }
                                        : seat
                                )
                            );
                        } catch (error) {
                            console.error("Invalid seat update:", error);
                        }
                    }
                );
            },

            onStompError: frame => {
                console.error("STOMP error:", frame);
            },

            onWebSocketError: error => {
                console.error("WebSocket connection error:", error);
            }
        });

        client.activate();

        return () => {
            client.deactivate();
        };
    }, [eventId, setSeats]);
}

export default useSeatUpdates;
