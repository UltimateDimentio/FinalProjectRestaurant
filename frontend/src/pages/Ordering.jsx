import { useState } from 'react'

function Ordering() {
    const [menuItems] = useState([
        { id: 1, name: 'Classic Burger', price: 12.99 },
        { id: 2, name: 'Margherita Pizza', price: 14.99 },
        { id: 3, name: 'Chicken Alfredo', price: 16.99 },
        { id: 4, name: 'Garden Salad', price: 8.99 },
    ])

    const [cart, setCart] = useState([])
    const [orderType, setOrderType] = useState('Pickup')
    const [showConfirmation, setShowConfirmation] = useState(false)

    function addToCart(item) {
        setCart((currentCart) => {
            const existingItem = currentCart.find(
                (cartItem) => cartItem.id === item.id
            )

            if (existingItem) {
                return currentCart.map((cartItem) =>
                    cartItem.id === item.id
                        ? { ...cartItem, quantity: cartItem.quantity + 1 }
                        : cartItem
                )
            }

            return [...currentCart, { ...item, quantity: 1 }]
        })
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
        )
    }

    function removeFromCart(id) {
        setCart((currentCart) =>
            currentCart.filter((item) => item.id !== id)
        )
    }

    function confirmOrder() {
        if (cart.length === 0) {
            return
        }

        setShowConfirmation(true)
    }

    const total = cart.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
    )

    if (showConfirmation) {
        return (
            <main className="ordering-page">
                <h1>Order Confirmed</h1>
                <p>Thank you for your order.</p>
                <p>Order type: {orderType}</p>
                <p>Total: ${total.toFixed(2)}</p>

                <button
                    type="button"
                    onClick={() => {
                        setCart([])
                        setShowConfirmation(false)
                    }}
                >
                    Place Another Order
                </button>
            </main>
        )
    }

    return (
        <main className="ordering-page">
            <h1>Place an Order</h1>

            <section>
                <h2>Menu</h2>

                {menuItems.map((item) => (
                    <article className="order-menu-item" key={item.id}>
                        <div>
                            <h3>{item.name}</h3>
                            <p>${item.price.toFixed(2)}</p>
                        </div>

                        <button type="button" onClick={() => addToCart(item)}>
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
                                    onClick={() => decreaseQuantity(item.id)}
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
                                    onClick={() => removeFromCart(item.id)}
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
                        checked={orderType === 'Pickup'}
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
                        checked={orderType === 'Delivery'}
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
    )
}

export default Ordering