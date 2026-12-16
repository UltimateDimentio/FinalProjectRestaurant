import { useEffect, useState } from "react";
import API_URL from "../../services/api";

function OrderingManagement() {
    const [orders, setOrders] = useState([]);
    const [error, setError] = useState("");

    async function loadOrders() {
        const response = await fetch(`${API_URL}/admin/ordering`, {
            credentials: "include"
        });

        if (!response.ok) {
            throw new Error("Unable to load orders");
        }

        setOrders(await response.json());
    }

    useEffect(() => {
        loadOrders().catch((loadError) => setError(loadError.message));
    }, []);

    async function deleteOrder(orderId) {
        if (!window.confirm("Delete this order?")) return;

        try {
            const response = await fetch(`${API_URL}/admin/ordering/${orderId}`, {
                method: "DELETE",
                credentials: "include"
            });

            if (!response.ok) {
                throw new Error("Unable to delete order");
            }

            await loadOrders();
        } catch (deleteError) {
            setError(deleteError.message);
        }
    }

    return (
        <main>
            <h1>Order Management</h1>
            {error && <p role="alert">{error}</p>}

            {orders.length === 0 ? (
                <p>No orders found.</p>
            ) : (
                orders.map((order) => (
                    <article key={order.orderID}>
                        <h2>Order #{order.orderID}</h2>
                        <p>Total: ${Number(order.Total).toFixed(2)}</p>
                        <p>Type: {order.orderType}</p>
                        <p>User: {order.username}</p>
                        <p>Email: {order.email}</p>
                        <button type="button" onClick={() => deleteOrder(order.orderID)}>
                            Delete
                        </button>
                    </article>
                ))
            )}
        </main>
    );
}

export default OrderingManagement;