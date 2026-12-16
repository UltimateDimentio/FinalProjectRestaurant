import { useEffect, useState } from "react";
import API_URL from "../services/api";


function Ordering() {
    const [menuItems, setMenuItems] = useState([]);
    const [cart, setCart] = useState([]);
    const [orderType, setOrderType] = useState("Pickup");
    const [showConfirmation, setShowConfirmation] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const categories = [
        "All",
        "Starters",
        "Mains",
        "Desserts",
        "Beverages"
    ];
    const [selectedCategory, setSelectedCategory] = useState("All");

    useEffect(() => {
        async function fetchMenu() {
            try {
                setLoading(true);
                setError("");

                const response = await fetch(`${API_URL}/menu`);

                if (!response.ok) {
                    throw new Error("Unable to retrieve menu");
                }

                const data = await response.json();

                const normalizedItems = data.map((item) => ({
                    ...item,
                    id: item.menuID,
                    price: Number(item.price)
                }));

                setMenuItems(normalizedItems);
            } catch (fetchError) {
                setError(fetchError.message);
            } finally {
                setLoading(false);
            }
        }

        fetchMenu();
    }, []);
    

    const displayedItems =
        selectedCategory === "All"
            ? menuItems
            : menuItems.filter(
                (item) => item.category === selectedCategory
            );

    function addToCart(item) {
        setCart((currentCart) => {
            const existingItem = currentCart.find(
                (cartItem) => cartItem.id === item.id
            );

            if (existingItem) {
                return currentCart.map((cartItem) =>
                    cartItem.id === item.id
                        ? { ...cartItem, quantity: cartItem.quantity + 1 }
                        : cartItem
                );
            }

            return [...currentCart, { ...item, quantity: 1 }];
        });
    }

    function decreaseQuantity(id) {
        setCart((currentCart) =>
            currentCart
                .map((item) =>
                    item.id === id
                        ? { ...item, quantity: item.quantity - 1 }
                        : item
                )
                .filter((item) => item.quantity > 0)
        );
    }

    function removeFromCart(id) {
        setCart((currentCart) =>
            currentCart.filter((item) => item.id !== id)
        );
    }

    async function confirmOrder() {
        if (cart.length === 0) {
            return;
        }

        try {
            setError("");

            const response = await fetch(`${API_URL}/ordering`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                credentials: "include",
                body: JSON.stringify({
                    Total: total,
                    orderType
                })
            });

            if (!response.ok) {
                throw new Error("Unable to submit order");
            }

            setShowConfirmation(true);
        } catch (submitError) {
            setError(submitError.message);
        }
    }

    const total = cart.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
    );

    if (showConfirmation) {
        return (
            <main className="ordering-page">
                <h1>Order Confirmed</h1>
                <p>Thank you for your order.</p>
                <p>Order type: {orderType}</p>

                {cart.map((item) => (
                    <article className="order-menu-item" key={item.id}>
                        <div>
                            <p>
                                <strong>-</strong> {item.name},{" "}
                                {item.category}, ${item.price.toFixed(2)}
                            </p>
                        </div>
                    </article>
                ))}

                <p>
                    <strong>Total:</strong> ${total.toFixed(2)}
                </p>

                <button
                    type="button"
                    onClick={() => {
                        setCart([]);
                        setShowConfirmation(false);
                    }}
                >
                    Place Another Order
                </button>
            </main>
        );
    }

    return (
        <main className="ordering-page">
            <h1>Place an Order</h1>

            {loading && <p>Loading menu...</p>}
            {error && <p role="alert">{error}</p>}

            <section>
                <h2>Menu</h2>

                <div className="menu-categories">
                    {categories.map((category) => (
                        <button
                            type="button"
                            key={category}
                            onClick={() => setSelectedCategory(category)}
                        >
                            {category}
                        </button>
                    ))}
                </div>

                {!loading && !error && displayedItems.map((item) => (
                    <article className="order-menu-item" key={item.id}>
                        <div>
                            <h2>{item.name}</h2>
                            <p>{item.category}</p>
                            <p>${item.price.toFixed(2)}</p>
                        </div>

                        <button
                            type="button"
                            onClick={() => addToCart(item)}
                        >
                            Add
                        </button>
                    </article>
                ))}
            </section>

            <section>
                <h2>Shopping Cart</h2>

                {cart.length === 0 ? (
                    <p>Your cart is empty.</p>
                ) : (
                    cart.map((item) => (
                        <article className="cart-item" key={item.id}>
                            <div>
                                <h3>{item.name}</h3>
                                <p>
                                    ${item.price.toFixed(2)} x {item.quantity}
                                </p>
                            </div>

                            <div className="cart-controls">
                                <button
                                    type="button"
                                    onClick={() =>
                                        decreaseQuantity(item.id)
                                    }
                                >
                                    -
                                </button>
                                <span>{item.quantity}</span>
                                <button
                                    type="button"
                                    onClick={() => addToCart(item)}
                                >
                                    +
                                </button>
                                <button
                                    type="button"
                                    onClick={() =>
                                        removeFromCart(item.id)
                                    }
                                >
                                    Remove
                                </button>
                            </div>
                        </article>
                    ))
                )}
            </section>

            <section>
                <h2>Order Type</h2>

                <label>
                    <input
                        type="radio"
                        name="orderType"
                        value="Pickup"
                        checked={orderType === "Pickup"}
                        onChange={(event) =>
                            setOrderType(event.target.value)
                        }
                    />
                    Pickup
                </label>

                <label>
                    <input
                        type="radio"
                        name="orderType"
                        value="Delivery"
                        checked={orderType === "Delivery"}
                        onChange={(event) =>
                            setOrderType(event.target.value)
                        }
                    />
                    Delivery
                </label>
            </section>

            <section className="order-summary">
                <h2>Order Summary</h2>
                <strong>Total: ${total.toFixed(2)}</strong>

                <button
                    type="button"
                    onClick={confirmOrder}
                    disabled={cart.length === 0}
                >
                    Confirm Order
                </button>
            </section>
        </main>
    );
}

export default Ordering;