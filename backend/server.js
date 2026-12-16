import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import {pool} from "./config/db.js";
import session from "express-session";
import MySQLStoreFactory from "express-mysql-session";

dotenv.config();

const app = express();

const PORT = process.env.PORT || 5000;

app.use(cors({
    origin: "http://localhost:5173",
    credentials: true
}));
app.use(express.json());

function requireAuth(req, res, next) {
    if (!req.session.user) {
        return res.status(401).json({ message: "Please sign in first" });
    }

    next();
}

//GET GET GET GET GET GET

app.get("/api/users", async (req, res) => {
    try {
        const [rows] = await pool.execute("SELECT user_id, email, role FROM users");
        res.json(rows);
    } catch (error) {
        res.status(500).json({ message: "Unable to retrieve users", error: error.message });
    }
});

app.get("/api/profile", requireAuth, (req, res) => {
    res.json({ user: req.session.user });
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

        res.status(201).json({ message: "Menu added succesfully", orderID: result.orderID });
    } catch (error) {
        res.status(500).json({ message: "error", error: error.message });
    }
});

app.post("/api/ordering", async (req, res) => {
    try {
        const { Total, orderType } = req.body;
        const sql = "INSERT INTO ordering (Total, orderType) VALUES (?, ?)";
        const [result] = await pool.execute(sql, [Total, orderType]);

        res.status(201).json({ message: "Order added succesfully", resID: result.resID });
    } catch (error) {
        res.status(500).json({ message: "error", error: error.message });
    }
});

app.post("/api/reservation", async (req, res) => {
    try {
        const { day, people, hour, reservationAt } = req.body;
        const sql = "INSERT INTO reservation (people, hour, reservationAt) VALUES (?, ?, ?)";
        const [result] = await pool.execute(sql, [people, hour, reservationAt]);

        res.status(201).json({ message: "reservation added succesfully", menuID: result.menuID });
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
        const [rows] = await pool.execute("SELECT * FROM users WHERE email = ?", [email]);
        const user = rows[0];

        if (!user || !(await bcrypt.compare(password, user.password_hash))) {
            return res.status(401).json({ message: "Invalid email or password" });
        }

        req.session.user = { userId: user.user_id, email: user.email, role: user.role };

        res.json({ message: "Signin successful", user: req.session.user });
    } catch (error) {
        res.status(500).json({ message: "Signin failed", error: error.message });
    }
});

app.post("/api/logout", (req, res) => {
    req.session.destroy((error) => {
        if (error) {
            return res.status(500).json({ message: "Logout failed" });
        }

        res.clearCookie("student_registration_sid");
        res.json({ message: "Logout successful" });
    });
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