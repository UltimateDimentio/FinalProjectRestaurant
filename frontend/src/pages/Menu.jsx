import { useState } from 'react'

function Menu() {
    const [menuItems] = useState([
        {
            id: 1,
            name: 'Classic Burger',
            description: 'Beef patty, lettuce, tomato, cheese, and house sauce.',
            price: '$12.99',
        },
        {
            id: 2,
            name: 'Margherita Pizza',
            description: 'Tomato sauce, mozzarella, and fresh basil.',
            price: '$14.99',
        },
        {
            id: 3,
            name: 'Chicken Alfredo',
            description: 'Fettuccine pasta with creamy Alfredo sauce and chicken.',
            price: '$16.99',
        },
        {
            id: 4,
            name: 'Garden Salad',
            description: 'Mixed greens, cucumber, tomatoes, carrots, and dressing.',
            price: '$8.99',
        },
    ])

    const [searchTerm, setSearchTerm] = useState('')

    const filteredItems = menuItems.filter((item) =>
        item.name.toLowerCase().includes(searchTerm.toLowerCase())
    )

    return (
        <main className="restaurant-menu">
            <header className="menu-header">
                <h1>Restaurant Menu</h1>
                <p>Browse our available dishes.</p>
            </header>

            <input
                className="menu-search"
                type="search"
                placeholder="Search menu items..."
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
            />

            <section className="menu-list">
                {filteredItems.length > 0 ? (
                    filteredItems.map((item) => (
                        <article className="menu-item" key={item.id}>
                            <div>
                                <h2>{item.name}</h2>
                                <p>{item.description}</p>
                            </div>
                            <strong>{item.price}</strong>
                        </article>
                    ))
                ) : (
                    <p>No menu items found.</p>
                )}
            </section>
        </main>
    )
}

export default Menu