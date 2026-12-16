import { useState } from "react";
import API_URL from "../services/api";

function Signup() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [message, setMessage] = useState("");
    const [username, setUsername] = useState("");
    const [role, setRole] = useState("customer");
    const allowedRoles = ["customer", "admin"];

    if (!allowedRoles.includes(role)) {
        return res.status(400).json({ message: "Invalid account role" });
    }

    async function handleSubmit(e) {
        e.preventDefault();

        try {
            const response = await fetch(`${API_URL}/signup`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ username, email, password, role })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Signup failed");
            }

            setMessage(data.message || "Account created successfully");
            setEmail("");
            setPassword("");
        } catch (error) {
            setMessage(error.message);
        }
    }

    return (
        <form onSubmit={handleSubmit}>
            <h2>Signup</h2>
            <label>Username:</label>
            <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} />
            <label>Email:</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            <label>Account Type:</label>
            <select type="text" value={role} onChange={(e) => setRole(e.target.value)}>
                <option value="customer">Customer</option>
                <option value="admin">Administrator</option>
            </select>
            <label>Password:</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
            <button type="submit">Create Account</button>
            <p>{message}</p>
        </form>
    );
}

export default Signup;