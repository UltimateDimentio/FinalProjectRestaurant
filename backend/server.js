import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import pool from "./config/db.js";
import session from "express-session";
import sessionStore from "./config/db.js";


const app = express();

const PORT = 5000;

dotenv.config();

app.use(cors({
    origin: "http://localhost:5173",
    credentials: true
}));
app.use(session({
    key: "student_registration_sid",
    secret: "replace_this_with_a_long_random_secret",
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
    cookie: { httpOnly: true, secure: false, sameSite: "lax", maxAge: 1000 * 60 * 60 }
}));
app.use(express.json());

function requireAuth(req, res, next) {
    if (!req.session.user) {
        return res.status(401).json({ message: "Please sign in first" });
    }

    next();
}

app.get("/", (req, res) => {
    res.send("Student Registration System API is running!");
});

app.get('/home',(req, res)=>{
    res.send("Hello from home route")
})

app.get("/api/profile", requireAuth, (req, res) => {
    res.json({ user: req.session.user });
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

app.post("/api/logout", (req, res) => {
    req.session.destroy((error) => {
        if (error) {
            return res.status(500).json({ message: "Logout failed" });
        }

        res.clearCookie("student_registration_sid");
        res.json({ message: "Logout successful" });
    });
});

app.post("/api/students", async (req, res) => {
    try {
        const { user_id, first_name, last_name, phone, address } = req.body;
        const sql = "INSERT INTO students (user_id, first_name, last_name, phone, address) VALUES (?, ?, ?, ?, ?)";
        const [result] = await pool.execute(sql, [user_id, first_name, last_name, phone, address]);

        res.status(201).json({ message: "Student registered successfully", studentId: result.insertId });
    } catch (error) {
        res.status(500).json({ message: "Student registration failed", error: error.message });
    }
});

app.post("/api/courses", async (req, res) => {
    try {
        const { course_code, course_name, description } = req.body;
        const sql = "INSERT INTO courses (course_code, course_name, description) VALUES (?, ?, ?)";
        const [result] = await pool.execute(sql, [course_code, course_name, description]);

        res.status(201).json({ message: "Course created successfully", courseId: result.insertId });
    } catch (error) {
        res.status(500).json({ message: "Course creation failed", error: error.message });
    }
});

app.post("/api/enrollments", async (req, res) => {
    try {
        const { student_id, course_id, enrollment_date } = req.body;
        const sql = "INSERT INTO enrollments (student_id, course_id, enrollment_date) VALUES (?, ?, ?)";
        const [result] = await pool.execute(sql, [student_id, course_id, enrollment_date]);

        res.status(201).json({ message: "Student enrolled successfully", enrollmentId: result.insertId });
    } catch (error) {
        res.status(500).json({ message: "Enrollment failed", error: error.message });
    }
});

//Creating GET APIs to Retrieve Data
app.get("/api/students", requireAuth, async (req, res) => {
    try {
        const [rows] = await pool.execute("SELECT * FROM students");
        res.json(rows);
    } catch (error) {
        res.status(500).json({ message: "Unable to retrieve students", error: error.message });
    }
});

app.get("/api/courses", requireAuth, async (req, res) => {
    try {
        const [rows] = await pool.execute("SELECT * FROM courses");
        res.json(rows);
    } catch (error) {
        res.status(500).json({ message: "Unable to retrieve courses", error: error.message });
    }
});

app.get("/api/enrollments", requireAuth, async (req, res) => {
    try {
        const [rows] = await pool.execute("SELECT * FROM enrollments");
        res.json(rows);
    } catch (error) {
        res.status(500).json({ message: "Unable to retrieve enrollments", error: error.message });
    }
});

app.get("/api/users", requireAuth, async (req, res) => {
    try {
        const [rows] = await pool.execute("SELECT user_id, email, role FROM users");
        res.json(rows);
    } catch (error) {
        res.status(500).json({ message: "Unable to retrieve users", error: error.message });
    }
});

app.use((req, res) => {
    res.status(404).json({ message: "API endpoint not found" });
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});