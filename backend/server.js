import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import pool from "./config/db.js";

dotenv.config();

const app = express();

const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

//GET GET GET GET GET GET

app.get("/test-db", async (req, res) => {
    try {
        const [rows] = await pool.query("SELECT * FROM test_connection");

        res.json(rows);
    } catch (error) {
        res.status(500).json({
            message: "Database connection failed",
            error: error.message
        });
    }
});

app.get("/api/users", async (req, res) => {
    try {
        const [rows] = await pool.execute("SELECT user_id, email, role FROM users");
        res.json(rows);
    } catch (error) {
        res.status(500).json({ message: "Unable to retrieve users", error: error.message });
    }
});

app.get("/api/menu", async (req, res) => {
    try {
        const [rows] = await pool.execute("SELECT * FROM menu");
        res.json(rows);
    } catch (error) {
        res.status(500).json({ message: "Unable to retrieve menu", error: error.message });
    }
});

app.get("/api/ordering", async (req, res) => {
    try {
        const [rows] = await pool.execute("SELECT * FROM ordering");
        res.json(rows);
    } catch (error) {
        res.status(500).json({ message: "Unable to retrieve ordering", error: error.message });
    }
});

app.get("/api/reservation", async (req, res) => {
    try {
        const [rows] = await pool.execute("SELECT * FROM reservation");
        res.json(rows);
    } catch (error) {
        res.status(500).json({ message: "Unable to retrieve reservation", error: error.message });
    }
});


//POST POST POST POST POST
app.post("/api/menu", async (req, res) => {
    try {
        const { name, description, price, dietType, category } = req.body;
        const sql = "INSERT INTO menu (name, description, price, dietType, category) VALUES (?, ?, ?, ?, ?)";
        const [result] = await pool.execute(sql, [name, description, price, dietType, category]);

        res.status(201).json({ message: "Menu added succesfully", menuID: result.menuID });
    } catch (error) {
        res.status(500).json({ message: "error", error: error.message });
    }
});

app.post("/api/ordering", async (req, res) => {
    try {
        const { Total, orderType } = req.body;
        const sql = "INSERT INTO ordering (Total, orderType) VALUES (?, ?)";
        const [result] = await pool.execute(sql, [Total, orderType]);

        res.status(201).json({ message: "Order added succesfully", menuID: result.menuID });
    } catch (error) {
        res.status(500).json({ message: "error", error: error.message });
    }
});

app.post("/api/reservation", async (req, res) => {
    try {
        const { day, people, hour, reservationAt } = req.body;
        const sql = "INSERT INTO ordering (day, people, hour, reservationAt) VALUES (?, ?, ?, ?)";
        const [result] = await pool.execute(sql, [day, people, hour, reservationAt]);

        res.status(201).json({ message: "Order added succesfully", menuID: result.menuID });
    } catch (error) {
        res.status(500).json({ message: "error", error: error.message });
    }
});

app.post("/api/signup", async (req, res) => {
    try {
        const { email, password, role } = req.body;
        const passwordHash = await bcrypt.hash(password, 10);
        const sql = "INSERT INTO users (email, password_hash, role) VALUES (?, ?, ?)";
        const [result] = await pool.execute(sql, [email, passwordHash, role]);

        res.status(201).json({ message: "User registered successfully", userId: result.insertId });
    } catch (error) {
        res.status(500).json({ message: "Signup failed", error: error.message });
    }
});

app.post("/api/signin", async (req, res) => {
    try {
        const { email, password } = req.body;
        const sql = "SELECT * FROM users WHERE email = ?";
        const [rows] = await pool.execute(sql, [email]);
        const user = rows[0];

        if (!user) {
            return res.status(401).json({ message: "Invalid email or password" });
        }

        const isMatch = await bcrypt.compare(password, user.password_hash);

        if (!isMatch) {
            return res.status(401).json({ message: "Invalid email or password" });
        }

        res.json({ message: "Signin successful", userId: user.user_id, email: user.email, role: user.role });
    } catch (error) {
        res.status(500).json({ message: "Signin failed", error: error.message });
    }
});

//TEST
app.get("/", (req, res) => {
    res.json({ message: "Student Registration System API is running!" });
});

// Handle incorrect URLs
app.use((req, res) => {
    res.status(404).json({ message: "API endpoint not found" });
});

// Start the server
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});