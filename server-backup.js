
const express = require("express");
const cors = require("cors");
const Database = require("better-sqlite3");

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Database
const db = new Database("scholarpath.db");

db.exec(`
    CREATE TABLE IF NOT EXISTS messages (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT NOT NULL,
        message TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
`);

// Test route
app.get("/api", (req, res) => {
    res.json({
        message: "ScholarPath backend is running!"
    });
});

// Contact form route
app.post("/api/contact", (req, res) => {
    const { name, email, message } = req.body;

    if (!name || !email || !message) {
        return res.status(400).json({
            error: "Please complete all fields."
        });
    }

    const insert = db.prepare(`
        INSERT INTO messages (name, email, message)
        VALUES (?, ?, ?)
    `);

    insert.run(name, email, message);

    res.status(201).json({
        message: "Your message was received successfully."
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`ScholarPath backend running at http://localhost:${PORT}`);
});
