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

const MySQLStore = MySQLStoreFactory(session);

const sessionStore = new MySQLStore({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
});

app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    store: sessionStore,
    cookie: {
        httpOnly: true,
        sameSite: "lax",
        secure: false,
        maxAge: 1000 * 60 * 60 * 24
    }
}));

function requireAuth(req, res, next) {
    if (!req.session.user) {
        return res.status(401).json({ message: "Please sign in first" });
    }

    next();
}

function requireAdmin(req, res, next) {
    if (!req.session.user) {
        return res.status(401).json({ message: "Please sign in first" });
    }

    if (req.session.user.role !== "admin") {
        return res.status(403).json({ message: "Administrator access required" });
    }

    next();
}

//GET GET GET GET GET GET

app.get("/api/users", async (req, res) => {
    try {
        const [rows] = await pool.execute("SELECT user_id, username, email, role FROM users");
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

//This is for logged-in users
app.get("/api/my/orders", requireAuth, async (req, res) => {
    try {
        const [rows] = await pool.execute(
            "SELECT * FROM ordering WHERE user_id = ?",
            [req.session.user.userId]
        );

        res.json(rows);
    } catch (error) {
        res.status(500).json({
            message: "Unable to retrieve your orders",
            error: error.message
        });
    }
});

app.get("/api/my/reservations", requireAuth, async (req, res) => {
    try {
        const [rows] = await pool.execute(
            "SELECT * FROM reservation WHERE user_id = ?",
            [req.session.user.userId]
        );

        res.json(rows);
    } catch (error) {
        res.status(500).json({
            message: "Unable to retrieve your reservations",
            error: error.message
        });
    }
});

//Administrator
app.get("/api/admin/ordering", requireAdmin, async (req, res) => {
    try {
        const [rows] = await pool.execute(`
            SELECT
                o.orderID,
                o.Total,
                o.orderType,
                o.user_id,
                u.username,
                u.email
            FROM ordering o
            JOIN users u ON u.user_id = o.user_id
            ORDER BY o.orderID DESC
        `);

        res.json(rows);
    } catch (error) {
        res.status(500).json({
            message: "Unable to retrieve orders",
            error: error.message
        });
    }
});

app.get("/api/admin/reservation", requireAdmin, async (req, res) => {
    try {
        const [rows] = await pool.execute(`
            SELECT
                r.resID,
                r.people,
                r.hour,
                r.reservationAt,
                r.user_id,
                u.username,
                u.email
            FROM reservation r
            JOIN users u ON u.user_id = r.user_id
            ORDER BY r.reservationAt DESC
        `);

        res.json(rows);
    } catch (error) {
        res.status(500).json({
            message: "Unable to retrieve reservations",
            error: error.message
        });
    }
});

app.put("/api/admin/menu/:id", requireAdmin, async (req, res) => {
    const menuID = Number(req.params.id);
    const { name, description, price, dietType, category } = req.body;

    if (!Number.isInteger(menuID) || menuID < 1) {
        return res.status(400).json({ message: "Invalid menu item ID" });
    }

    try {
        const [existing] = await pool.execute(
            "SELECT menuID FROM menu WHERE menuID = ?",
            [menuID]
        );

        if (existing.length === 0) {
            return res.status(404).json({ message: "Menu item not found" });
        }

        await pool.execute(
            `UPDATE menu
             SET name = ?, description = ?, price = ?, dietType = ?, category = ?
             WHERE menuID = ?`,
            [name, description, price, dietType, category, menuID]
        );

        res.json({ message: "Menu item updated successfully" });
    } catch (error) {
        res.status(500).json({ message: "Unable to update menu item" });
    }
});

app.delete("/api/admin/menu/:id", requireAdmin, async (req, res) => {
    const menuID = Number(req.params.id);

    if (!Number.isInteger(menuID) || menuID < 1) {
        return res.status(400).json({ message: "Invalid menu item ID" });
    }

    try {
        const [result] = await pool.execute(
            "DELETE FROM menu WHERE menuID = ?",
            [menuID]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "Menu item not found" });
        }

        res.json({ message: "Menu item deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: "Unable to delete menu item" });
    }
});

app.delete("/api/admin/ordering/:id", requireAdmin, async (req, res) => {
    const orderID = Number(req.params.id);

    if (!Number.isInteger(orderID) || orderID < 1) {
        return res.status(400).json({ message: "Invalid order ID" });
    }

    try {
        const [result] = await pool.execute(
            "DELETE FROM ordering WHERE orderID = ?",
            [orderID]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "Order not found" });
        }

        res.json({ message: "Order deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: "Unable to delete order" });
    }
});


//POST POST POST POST POST
app.post("/api/menu", requireAdmin, async (req, res) => {
    try {
        const { name, description, price, dietType, category } = req.body;
        const sql = "INSERT INTO menu (name, description, price, dietType, category) VALUES (?, ?, ?, ?, ?)";
        const [result] = await pool.execute(sql, [name, description, price, dietType, category]);

        res.status(201).json({ message: "Menu added succesfully", orderID: result.orderID });
    } catch (error) {
        res.status(500).json({ message: "error", error: error.message });
    }
});

app.post("/api/ordering", requireAuth, async (req, res) => {
    const { Total, orderType } = req.body;
    const userId = req.session.user.userId;

    const sql =
        "INSERT INTO ordering (Total, orderType, user_id) VALUES (?, ?, ?)";

    const [result] = await pool.execute(sql, [Total, orderType, userId]);

    res.status(201).json({
        message: "Order added successfully",
        orderID: result.insertId
    });
});

app.post("/api/reservation", requireAuth, async (req, res) => {
    const { people, hour, reservationAt } = req.body;
    const userId = req.session.user.userId;

    const sql =
        "INSERT INTO reservation (people, hour, reservationAt, user_id) VALUES (?, ?, ?, ?)";

    const [result] = await pool.execute(
        sql,
        [people, hour, reservationAt, userId]
    );

    res.status(201).json({
        message: "Reservation added successfully",
        resID: result.insertId
    });
});

app.post("/api/signup", async (req, res) => {
    try {
        const { email, password, role, username } = req.body;
        const passwordHash = await bcrypt.hash(password, 10);
        const sql = "INSERT INTO users (email, password_hash, role, username) VALUES (?, ?, ?, ?)";
        const [result] = await pool.execute(sql, [email, passwordHash, role, username]);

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

        req.session.user = { userId: user.user_id, username: user.username, email: user.email, role: user.role };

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