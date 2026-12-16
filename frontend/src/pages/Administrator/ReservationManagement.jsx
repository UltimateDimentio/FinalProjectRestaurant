import { useEffect, useState } from "react";
import API_URL from "../../services/api";

function ReservationManagement() {
    const [reservations, setReservations] = useState([]);
    const [error, setError] = useState("");

    async function loadReservations() {
        const response = await fetch(`${API_URL}/admin/reservation`, {
            credentials: "include"
        });

        if (!response.ok) {
            throw new Error("Unable to load reservations");
        }

        setReservations(await response.json());
    }

    useEffect(() => {
        loadReservations().catch((loadError) => setError(loadError.message));
    }, []);

    async function deleteReservation(reservationId) {
        if (!window.confirm("Delete this reservation?")) return;

        try {
            const response = await fetch(
                `${API_URL}/admin/reservation/${reservationId}`,
                {
                    method: "DELETE",
                    credentials: "include"
                }
            );

            if (!response.ok) {
                throw new Error("Unable to delete reservation");
            }

            await loadReservations();
        } catch (deleteError) {
            setError(deleteError.message);
        }
    }

    return (
        <main>
            <h1>Reservation Management</h1>
            {error && <p role="alert">{error}</p>}

            {reservations.length === 0 ? (
                <p>No reservations found.</p>
            ) : (
                reservations.map((reservation) => (
                    <article key={reservation.resID}>
                        <h2>Reservation #{reservation.resID}</h2>
                        <p>People: {reservation.people}</p>
                        <p>Hour: {reservation.hour}</p>
                        <p>Date: {reservation.reservationAt}</p>
                        <p>User: {reservation.username}</p>
                        <p>Email: {reservation.email}</p>
                        <button
                            type="button"
                            onClick={() => deleteReservation(reservation.resID)}
                        >
                            Delete
                        </button>
                    </article>
                ))
            )}
        </main>
    );
}

export default ReservationManagement;