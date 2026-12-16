import { useEffect, useState } from "react";
import API_URL from "../services/api";

function Menu() {
    const [menuItems, setMenuItems] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("All");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const categories = [
        "All",
        "Starters",
        "Mains",
        "Desserts",
        "Beverages"
    ];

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
                setMenuItems(data);
            } catch (fetchError) {
                setError(fetchError.message);
            } finally {
                setLoading(false);
            }
        }

        fetchMenu();
    }, []);

    const displayedItems = menuItems.filter((item) => {
        const matchesSearch = item.name
            .toLowerCase()
            .includes(searchTerm.toLowerCase());

        const matchesCategory =
            selectedCategory === "All" ||
            item.category === selectedCategory;

        return matchesSearch && matchesCategory;
    });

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

            {loading && <p>Loading menu...</p>}
            {error && <p role="alert">{error}</p>}

            {!loading && !error && displayedItems.map((item) => (
                <article key={item.menuID}>
                    <h3>{item.name}</h3>
                    <p>Category: {item.category}</p>
                    <p>Description: {item.description}</p>
                    <p>Dietary restrictions: {item.dietType}</p>
                    <strong>${Number(item.price).toFixed(2)}</strong>
                </article>
            ))}

            {!loading && !error && displayedItems.length === 0 && (
                <p>No menu items found.</p>
            )}
        </main>
    );
}

export default Menu;