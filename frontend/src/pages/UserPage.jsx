import { useEffect, useState } from "react";
import { useAuth } from "../auth/AuthContext";
import API_URL from "../services/api";

function UserPage() {
    const { user } = useAuth();
    const [orders, setOrders] = useState([]);
    const [reservations, setReservations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        async function fetchUserRecords() {
            try {
                setLoading(true);
                setError("");

                const [ordersResponse, reservationsResponse] = await Promise.all([
                    fetch(`${API_URL}/my/orders`, { credentials: "include" }),
                    fetch(`${API_URL}/my/reservations`, { credentials: "include" })
                ]);

                if (!ordersResponse.ok || !reservationsResponse.ok) {
                    throw new Error("Unable to retrieve account records");
                }

                const [ordersData, reservationsData] = await Promise.all([
                    ordersResponse.json(),
                    reservationsResponse.json()
                ]);

                setOrders(ordersData);
                setReservations(reservationsData);
            } catch (fetchError) {
                setError(fetchError.message);
            } finally {
                setLoading(false);
            }
        }

        fetchUserRecords();
    }, []);

    if (loading) {
        return <main><p>Loading account records...</p></main>;
    }

    return (
        <main className="user-page">
            <h1>My Account</h1>
            {user && <p>Signed in as: <strong>{user.username}</strong>({user.email})</p>}
            {error && <p role="alert">{error}</p>}

            <section>
                <h2>My Orders</h2>

                {orders.length === 0 ? (
                    <p>You have not placed any orders.</p>
                ) : (
                    orders.map((order) => (
                        <article className="account-record" key={order.orderID}>
                            <p><strong>Order #{order.orderID}</strong></p>
                            <p>Type: {order.orderType}</p>
                            <p>Total: ${Number(order.Total).toFixed(2)}</p>
                        </article>
                    ))
                )}
            </section>

            <section>
                <h2>My Reservations</h2>

                {reservations.length === 0 ? (
                    <p>You have not made any reservations.</p>
                ) : (
                    reservations.map((reservation) => (
                        <article
                            className="account-record"
                            key={reservation.resID}
                        >
                            <p><strong>Reservation #{reservation.resID}</strong></p>
                            <p>People: {reservation.people}</p>
                            <p>Hour: {reservation.hour}</p>
                            <p>Date: {reservation.reservationAt}</p>
                        </article>
                    ))
                )}
            </section>
        </main>
    );
}

export default UserPage;