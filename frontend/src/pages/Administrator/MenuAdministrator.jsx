import { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import { useAuth } from "../../auth/AuthContext";
import API_URL from "../../services/api";

const emptyItem = {
    name: "",
    description: "",
    price: "",
    dietType: "",
    category: ""
};

function MenuAdministrator() {
    const { user } = useAuth();
    const [items, setItems] = useState([]);
    const [form, setForm] = useState(emptyItem);
    const [editingId, setEditingId] = useState(null);
    const [error, setError] = useState("");

    async function loadMenu() {
        const response = await fetch(`${API_URL}/menu`);
        if (!response.ok) {
            throw new Error("Unable to load menu");
        }
        setItems(await response.json());
    }

    useEffect(() => {
        loadMenu().catch((loadError) => setError(loadError.message));
    }, []);

    function updateField(event) {
        setForm({
            ...form,
            [event.target.name]: event.target.value
        });
    }

    async function saveItem(event) {
        event.preventEvent();
    }

    async function handleSubmit(event) {
        event.preventDefault();
        setError("");

        try {
            const url = editingId
                ? `${API_URL}/admin/menu/${editingId}`
                : `${API_URL}/menu`;

            const response = await fetch(url, {
                method: editingId ? "PUT" : "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify({
                    ...form,
                    price: Number(form.price)
                })
            });

            if (!response.ok) {
                const data = await response.json();
                throw new Error(data.message || "Unable to save menu item");
            }

            setForm(emptyItem);
            setEditingId(null);
            await loadMenu();
        } catch (submitError) {
            setError(submitError.message);
        }
    }

    function editItem(item) {
        setEditingId(item.menuID);
        setForm({
            name: item.name,
            description: item.description,
            price: item.price,
            dietType: item.dietType,
            category: item.category
        });
    }

    async function deleteItem(menuID) {
        if (!window.confirm("Delete this menu item?")) return;

        try {
            const response = await fetch(`${API_URL}/admin/menu/${menuID}`, {
                method: "DELETE",
                credentials: "include"
            });

            if (!response.ok) {
                throw new Error("Unable to delete menu item");
            }

            await loadMenu();
        } catch (deleteError) {
            setError(deleteError.message);
        }
    }

    return (
        <main>
            <h1>Administrator Menu</h1>

            {user && (
                <p>
                    Signed in as <strong>{user.username}</strong> ({user.email})
                </p>
            )}

            <nav>
                <NavLink to="/admin/users">Manage Users</NavLink> |{" "}
                <NavLink to="/admin/orders">Manage Orders</NavLink> |{" "}
                <NavLink to="/admin/reservations">Manage Reservations</NavLink>
            </nav>

            {error && <p role="alert">{error}</p>}

            <h2>{editingId ? "Edit Menu Item" : "Add Menu Item"}</h2>

            <form onSubmit={handleSubmit}>
                <input name="name" placeholder="Name" value={form.name} onChange={updateField} required />
                <input name="description" placeholder="Description" value={form.description} onChange={updateField} required />
                <input name="price" type="number" step="0.01" placeholder="Price" value={form.price} onChange={updateField} required />
                <input name="dietType" placeholder="Diet type" value={form.dietType} onChange={updateField} />
                <input name="category" placeholder="Category" value={form.category} onChange={updateField} required />

                <button type="submit">{editingId ? "Update Item" : "Add Item"}</button>
                {editingId && (
                    <button type="button" onClick={() => {
                        setEditingId(null);
                        setForm(emptyItem);
                    }}>
                        Cancel
                    </button>
                )}
            </form>

            <h2>Menu Items</h2>
            {items.map((item) => (
                <article key={item.menuID}>
                    <h3>{item.name}</h3>
                    <p>{item.description}</p>
                    <p>Category: {item.category}</p>
                    <p>Diet: {item.dietType}</p>
                    <strong>${Number(item.price).toFixed(2)}</strong>
                    <br />
                    <button type="button" onClick={() => editItem(item)}>Edit</button>
                    <button type="button" onClick={() => deleteItem(item.menuID)}>Delete</button>
                </article>
            ))}
        </main>
    );
}

export default MenuAdministrator;