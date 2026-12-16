import { useEffect, useState } from "react";
import API_URL from "../../services/api";

const emptyUser = {
    username: "",
    email: "",
    password: "",
    role: "user"
};

function UserManagement() {
    const [users, setUsers] = useState([]);
    const [form, setForm] = useState(emptyUser);
    const [editingId, setEditingId] = useState(null);
    const [error, setError] = useState("");

    async function loadUsers() {
        const response = await fetch(`${API_URL}/users`, {
            credentials: "include"
        });

        if (!response.ok) {
            throw new Error("Unable to load users");
        }

        setUsers(await response.json());
    }

    useEffect(() => {
        loadUsers().catch((loadError) => setError(loadError.message));
    }, []);

    function updateField(event) {
        setForm({
            ...form,
            [event.target.name]: event.target.value
        });
    }

    async function handleSubmit(event) {
        event.preventDefault();
        setError("");

        try {
            const response = await fetch(
                editingId
                    ? `${API_URL}/admin/users/${editingId}`
                    : `${API_URL}/signup`,
                {
                    method: editingId ? "PUT" : "POST",
                    headers: { "Content-Type": "application/json" },
                    credentials: "include",
                    body: JSON.stringify(form)
                }
            );

            if (!response.ok) {
                const data = await response.json();
                throw new Error(data.message || "Unable to save user");
            }

            setForm(emptyUser);
            setEditingId(null);
            await loadUsers();
        } catch (submitError) {
            setError(submitError.message);
        }
    }

    function editUser(user) {
        setEditingId(user.user_id);
        setForm({
            username: user.username,
            email: user.email,
            password: "",
            role: user.role
        });
    }

    async function deleteUser(userId) {
        if (!window.confirm("Delete this user?")) return;

        try {
            const response = await fetch(`${API_URL}/admin/users/${userId}`, {
                method: "DELETE",
                credentials: "include"
            });

            if (!response.ok) {
                throw new Error("Unable to delete user");
            }

            await loadUsers();
        } catch (deleteError) {
            setError(deleteError.message);
        }
    }

    return (
        <main>
            <h1>User Management</h1>

            {error && <p role="alert">{error}</p>}

            <h2>{editingId ? "Edit User" : "Add User"}</h2>
            <form onSubmit={handleSubmit}>
                <input name="username" placeholder="Username" value={form.username} onChange={updateField} required />
                <input name="email" type="email" placeholder="Email" value={form.email} onChange={updateField} required />
                {!editingId && (
                    <input name="password" type="password" placeholder="Password" value={form.password} onChange={updateField} required />
                )}
                <select name="role" value={form.role} onChange={updateField}>
                    <option value="user">User</option>
                    <option value="admin">Admin</option>
                </select>
                <button type="submit">{editingId ? "Update User" : "Add User"}</button>
                {editingId && (
                    <button type="button" onClick={() => {
                        setEditingId(null);
                        setForm(emptyUser);
                    }}>
                        Cancel
                    </button>
                )}
            </form>

            <h2>Users</h2>
            {users.map((user) => (
                <article key={user.user_id}>
                    <p><strong>{user.username}</strong></p>
                    <p>Email: {user.email}</p>
                    <p>Role: {user.role}</p>
                    <button type="button" onClick={() => editUser(user)}>Edit</button>
                    <button type="button" onClick={() => deleteUser(user.user_id)}>Delete</button>
                </article>
            ))}
        </main>
    );
}

export default UserManagement;