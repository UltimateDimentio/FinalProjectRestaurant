import { useEffect, useState } from "react";
import API_URL from "../services/api";


function Menu() {
    const [menuItems] = useState([
    {
    id: 1,
    category: 'Starters',
    name: 'Bruschetta',
    description: 'Toasted bread topped with tomatoes, garlic, basil, and olive oil.',
    dietaryRestrictions: ['Vegetarian'],
    price: 8.99,
},
{
    id: 2,
    category: 'Starters',
    name: 'Caprese Salad',
    description: 'Fresh mozzarella, tomatoes, basil, olive oil, and balsamic glaze.',
    dietaryRestrictions: ['Vegetarian', 'Gluten-Free'],
    price: 10.99,
},
{
    id: 3,
    category: 'Starters',
    name: 'Garlic Bread',
    description: 'Toasted bread with garlic butter and herbs.',
    dietaryRestrictions: ['Vegetarian'],
    price: 6.99,
},
{
    id: 4,
    category: 'Mains',
    name: 'Spaghetti Carbonara',
    description: 'Spaghetti with eggs, pecorino cheese, pancetta, and black pepper.',
    dietaryRestrictions: ['Contains Dairy', 'Contains Pork'],
    price: 17.99,
},
{
    id: 5,
    category: 'Mains',
    name: 'Lasagna Bolognese',
    description: 'Layers of pasta, beef ragù, béchamel, and parmesan cheese.',
    dietaryRestrictions: ['Contains Dairy', 'Contains Beef'],
    price: 18.99,
},
{
    id: 6,
    category: 'Mains',
    name: 'Margherita Pizza',
    description: 'Tomato sauce, mozzarella, fresh basil, and olive oil.',
    dietaryRestrictions: ['Vegetarian'],
    price: 15.99,
},
{
    id: 7,
    category: 'Mains',
    name: 'Chicken Parmigiana',
    description: 'Breaded chicken with tomato sauce and melted mozzarella.',
    dietaryRestrictions: ['Contains Dairy', 'Contains Chicken'],
    price: 19.99,
},
{
    id: 8,
    category: 'Desserts',
    name: 'Tiramisu',
    description: 'Espresso-soaked ladyfingers with mascarpone cream.',
    dietaryRestrictions: ['Contains Dairy', 'Contains Gluten'],
    price: 7.99,
},
{
    id: 9,
    category: 'Desserts',
    name: 'Panna Cotta',
    description: 'Vanilla cream dessert topped with berry sauce.',
    dietaryRestrictions: ['Gluten-Free', 'Contains Dairy'],
    price: 7.49,
},
{
    id: 10,
    category: 'Desserts',
    name: 'Cannoli',
    description: 'Crisp pastry shells filled with sweet ricotta cream.',
    dietaryRestrictions: ['Contains Dairy', 'Contains Gluten'],
    price: 6.99,
},
{
    id: 11,
    category: 'Beverages',
    name: 'Italian Soda',
    description: 'Sparkling water with your choice of fruit syrup.',
    dietaryRestrictions: ['None'],
    price: 4.49,
},
{
    id: 12,
    category: 'Beverages',
    name: 'Espresso',
    description: 'A small, strong Italian-style coffee.',
    dietaryRestrictions: ['None'],
    price: 3.49,
},
{
    id: 13,
    category: 'Beverages',
    name: 'Sparkling Water',
    description: 'Sparkling mineral water.',
    dietaryRestrictions: ['None'],
    price: 3.99,
},
])
    const [searchTerm, setSearchTerm] = useState('')

    const filteredItems = menuItems.filter((item) =>
        item.name.toLowerCase().includes(searchTerm.toLowerCase())
    )

    const [selectedCategory, setSelectedCategory] = useState('All')

    const categories = ['All', 'Starters', 'Mains', 'Desserts', 'Beverages']

    const displayedItems =
        selectedCategory === 'All'
            ? menuItems
            : menuItems.filter((item) => item.category === selectedCategory)
    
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
            {displayedItems.map((item) => (
                <article key={item.id}>
                    <h3>{item.name}</h3>
                    <p>Category: {item.category}</p>
                    <p>Description: {item.description}</p>
                    <p>Dietary restrictions: {item.dietaryRestrictions}</p>
                    <strong>${item.price.toFixed(2)}</strong>
                </article>
            ))}
        </main>
    )
}

export default Menu