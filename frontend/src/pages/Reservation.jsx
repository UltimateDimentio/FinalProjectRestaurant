import { useEffect, useState } from "react";
import API_URL from "../services/api";

function Reservation() {
    const [day, setDay] = useState("");
    const [people, setPeople] = useState("2");
    const [availableHours, setAvailableHours] = useState([]);
    const [showConfirmation, setShowConfirmation] = useState(false);
    const [selectedHour, setSelectedHour] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [myReservations, setMyReservations] = useState([]);

    useEffect(() => {
        async function loadMyReservations() {
            const response = await fetch(`${API_URL}/my/reservations`, {
                credentials: "include"
            });
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to load your reservations");
            }

            setMyReservations(data);
        }

        loadMyReservations().catch((loadError) => setError(loadError.message));
    }, []);

    const hours = [
        "5:00 PM",
        "5:30 PM",
        "6:00 PM",
        "6:30 PM",
        "7:00 PM",
        "7:30 PM",
        "8:00 PM"
    ];

    useEffect(() => {
        setAvailableHours([]);
        setSelectedHour("");
    }, [day, people]);

    function findAvailableHours(event) {
        event.preventDefault();

        if (!day) {
            setAvailableHours([]);
            return;
        }

        const partySize = Number(people);
        const date = new Date(`${day}T00:00:00`);
        const isWeekend = date.getDay() === 0 || date.getDay() === 6;

        if (partySize >= 6) {
            setAvailableHours(["5:00 PM", "7:00 PM"]);
        } else if (isWeekend) {
            setAvailableHours(["5:30 PM", "6:30 PM", "8:00 PM"]);
        } else {
            setAvailableHours(hours);
        }
    }

    function getReservationDatetime() {
        const timeByLabel = {
            "5:00 PM": "17:00",
            "5:30 PM": "17:30",
            "6:00 PM": "18:00",
            "6:30 PM": "18:30",
            "7:00 PM": "19:00",
            "7:30 PM": "19:30",
            "8:00 PM": "20:00"
        };

        return `${day} ${timeByLabel[selectedHour]}:00`;
    }

    async function confirmReservation() {
        if (!day || !selectedHour) {
            setError("Select a date and available hour.");
            return;
        }

        try {
            setLoading(true);
            setError("");

            const response = await fetch(`${API_URL}/reservation`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                credentials: "include",
                body: JSON.stringify({
                    day,
                    people: Number(people),
                    hour: selectedHour,
                    reservationAt: getReservationDatetime()
                })
            });

            if (!response.ok) {
                throw new Error("Unable to save reservation");
            }

            setShowConfirmation(true);
        } catch (submitError) {
            setError(submitError.message);
        } finally {
            setLoading(false);
        }
    }

    if (showConfirmation) {
        return (
            <main className="ordering-page">
                <section>
                    <h2>Your Reservations</h2>
                    {myReservations.length === 0 ? (
                        <p>You have no reservations yet.</p>
                    ) : (
                        myReservations.map((reservation) => (
                            <article key={reservation.resID}>
                                <p>Reservation #{reservation.resID}</p>
                                <p>People: {reservation.people}</p>
                                <p>Hour: {reservation.hour}</p>
                                <p>Date: {reservation.reservationAt}</p>
                            </article>
                        ))
                    )}
                </section>
                <h1>Reservation Confirmed</h1>
                <p>Thank you for your reservation.</p>
                <p>People: {people}</p>
                <p>Day: {day}</p>
                <p>Hour: {selectedHour}</p>

                <button
                    type="button"
                    onClick={() => {
                        setShowConfirmation(false);
                        setSelectedHour("");
                        setAvailableHours([]);
                        setDay("");
                    }}
                >
                    Make another reservation
                </button>
            </main>
        );
    }

    return (
        <main className="reservation-page">
            <h1>Table Reservation</h1>

            {error && <p role="alert">{error}</p>}

            <form onSubmit={findAvailableHours}>
                <label htmlFor="reservation-day">Date</label>
                <input
                    id="reservation-day"
                    type="date"
                    value={day}
                    min={new Date().toLocaleDateString("en-CA")}
                    onChange={(event) => setDay(event.target.value)}
                />

                <label htmlFor="reservation-people">
                    Number of people
                </label>
                <select
                    id="reservation-people"
                    value={people}
                    onChange={(event) => setPeople(event.target.value)}
                >
                    {[1, 2, 3, 4, 5, 6, 7, 8].map((partySize) => (
                        <option key={partySize} value={partySize}>
                            {partySize}{" "}
                            {partySize === 1 ? "person" : "people"}
                        </option>
                    ))}
                </select>

                <button type="submit">Find</button>
            </form>

            {day && availableHours.length > 0 && (
                <section>
                    <h2>Available Hours</h2>
                    <p>
                        {day} - {people}{" "}
                        {people === "1" ? "person" : "people"} -{" "}
                        {selectedHour}
                    </p>

                    <div className="available-hours">
                        {availableHours.map((hour) => (
                            <button
                                type="button"
                                key={hour}
                                onClick={() => setSelectedHour(hour)}
                                aria-pressed={selectedHour === hour}
                            >
                                {hour}
                            </button>
                        ))}

                        <button
                            type="button"
                            onClick={confirmReservation}
                            disabled={!selectedHour || loading}
                        >
                            {loading
                                ? "Saving..."
                                : "Confirm reservation"}
                        </button>
                    </div>
                </section>
            )}

            {day && availableHours.length === 0 && (
                <p>Select a date and party size to view available hours.</p>
            )}
        </main>
    );
}

export default Reservation;