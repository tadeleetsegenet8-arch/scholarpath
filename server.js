
const express = require("express");
const cors = require("cors");
const Database = require("better-sqlite3");

const app = express();
const PORT = 3000;

// MIDDLEWARE
app.use(cors());
app.use(express.json());

// DATABASE
const db = new Database("scholarpath.db");

// CONTACT MESSAGES TABLE
db.exec(`
    CREATE TABLE IF NOT EXISTS messages (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT NOT NULL,
        message TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
`);

// OPPORTUNITIES TABLE
db.exec(`
    CREATE TABLE IF NOT EXISTS opportunities (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        category TEXT NOT NULL,
        description TEXT NOT NULL,
        overview TEXT,
        eligibility TEXT NOT NULL DEFAULT '[]',
        benefits TEXT NOT NULL DEFAULT '[]',
        requirements TEXT NOT NULL DEFAULT '[]'
    )
`);

// CHECK FOR MISSING OPPORTUNITY COLUMNS
const columns = db.prepare("PRAGMA table_info(opportunities)").all();
const columnNames = columns.map(column => column.name);

if (!columnNames.includes("eligibility")) {
    db.exec("ALTER TABLE opportunities ADD COLUMN eligibility TEXT NOT NULL DEFAULT '[]'");
}

if (!columnNames.includes("benefits")) {
    db.exec("ALTER TABLE opportunities ADD COLUMN benefits TEXT NOT NULL DEFAULT '[]'");
}

if (!columnNames.includes("requirements")) {
    db.exec("ALTER TABLE opportunities ADD COLUMN requirements TEXT NOT NULL DEFAULT '[]'");
}

// SAVED OPPORTUNITIES TABLE
db.exec(`
    CREATE TABLE IF NOT EXISTS saved_opportunities (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        opportunity_id TEXT NOT NULL,
        client_id TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
`);

const savedColumns = db.prepare(
    "PRAGMA table_info(saved_opportunities)"
).all();

if (!savedColumns.some(column => column.name === "client_id")) {
    db.exec(`
        ALTER TABLE saved_opportunities
        ADD COLUMN client_id TEXT NOT NULL DEFAULT 'default'
    `);
}

// SIX SCHOLARPATH OPPORTUNITIES
const opportunities = [
    {
        id: "international-scholarship",
        name: "International Undergraduate Scholarship",
        category: "Scholarship",
        description: "Explore an international scholarship opportunity designed to support students pursuing undergraduate education.",
        overview: "This sample scholarship listing introduces students to the possibility of studying at an international university. Always check the official scholarship provider for current application details, deadlines, and eligibility.",
        eligibility: [
            "Be a student planning to pursue undergraduate studies.",
            "Meet the academic requirements set by the scholarship provider.",
            "Meet any country or nationality requirements.",
            "Submit all required application documents."
        ],
        benefits: [
            "Potential financial support for education.",
            "Opportunity to study in an international environment.",
            "Academic and personal development."
        ],
        requirements: [
            "Academic transcripts or school results.",
            "A personal statement or motivation letter.",
            "Identification documents.",
            "Any additional documents requested by the provider."
        ]
    },
    {
        id: "technology-training",
        name: "Technology Training Program",
        category: "Training",
        description: "Develop practical digital and technology skills through a training opportunity.",
        overview: "This sample training listing is intended for students interested in learning more about technology. Check the official training provider for the actual course content, application process, and availability.",
        eligibility: [
            "Have an interest in technology and digital skills.",
            "Meet the training provider's age requirements.",
            "Be willing to participate in the learning activities."
        ],
        benefits: [
            "Develop practical technology skills.",
            "Build confidence using digital tools.",
            "Explore possible technology career paths."
        ],
        requirements: [
            "Complete the application form.",
            "Provide the requested personal information.",
            "Meet any additional requirements set by the provider."
        ]
    },
    {
        id: "student-exchange",
        name: "Student Exchange Program",
        category: "Exchange Program",
        description: "Discover an opportunity to experience education and culture in another country.",
        overview: "This sample exchange program listing introduces students to international learning experiences. Actual exchange programs have different eligibility rules, durations, and application procedures.",
        eligibility: [
            "Be currently enrolled in an eligible school or institution.",
            "Meet the program's academic requirements.",
            "Meet the age and nationality requirements, if applicable.",
            "Be willing to participate in cultural and educational activities."
        ],
        benefits: [
            "Experience a different learning environment.",
            "Develop communication and intercultural skills.",
            "Meet students from different backgrounds."
        ],
        requirements: [
            "School transcripts or academic records.",
            "A completed application form.",
            "A recommendation letter, if required.",
            "Any documents requested by the program."
        ]
    },
    {
        id: "science-research",
        name: "Science and Research Program",
        category: "Research",
        description: "Explore opportunities to learn about scientific research and develop problem-solving skills.",
        overview: "This sample research listing is for students interested in science, investigation, and discovery. Check the official organization for available research areas and participation requirements.",
        eligibility: [
            "Have an interest in science or research.",
            "Meet the program's academic requirements.",
            "Be willing to learn and work on research activities."
        ],
        benefits: [
            "Develop research and critical-thinking skills.",
            "Learn more about scientific methods.",
            "Gain exposure to research environments."
        ],
        requirements: [
            "Complete the program application.",
            "Provide academic information.",
            "Submit any required statement of interest.",
            "Meet additional program requirements."
        ]
    },
    {
        id: "online-learning",
        name: "Online Learning Program",
        category: "Online Course",
        description: "Improve your knowledge and skills through flexible online learning.",
        overview: "This sample online learning listing introduces students to courses that can be completed remotely. Course availability, costs, certificates, and requirements depend on the actual learning platform.",
        eligibility: [
            "Have access to a suitable device.",
            "Have an internet connection when required.",
            "Meet the course's entry requirements."
        ],
        benefits: [
            "Learn at a flexible pace.",
            "Explore subjects beyond the classroom.",
            "Develop independent learning skills."
        ],
        requirements: [
            "Register on the learning platform.",
            "Choose an available course.",
            "Complete any required learning activities."
        ]
    },
    {
        id: "youth-leadership",
        name: "Youth Leadership Program",
        category: "Leadership",
        description: "Build leadership, teamwork, and communication skills through youth-focused activities.",
        overview: "This sample leadership listing is designed for students interested in community involvement and personal development. Check the official organizer for program dates and participation requirements.",
        eligibility: [
            "Have an interest in leadership and community involvement.",
            "Meet the organizer's age requirements.",
            "Be willing to participate in group activities."
        ],
        benefits: [
            "Develop leadership and teamwork skills.",
            "Improve communication and confidence.",
            "Learn about community engagement."
        ],
        requirements: [
            "Complete the registration or application form.",
            "Provide the requested personal information.",
            "Attend the required activities."
        ]
    }
];

// INSERT OPPORTUNITIES
const insertOpportunity = db.prepare(`
    INSERT INTO opportunities (
        id, name, category, description, overview,
        eligibility, benefits, requirements
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
        name = excluded.name,
        category = excluded.category,
        description = excluded.description,
        overview = excluded.overview,
        eligibility = excluded.eligibility,
        benefits = excluded.benefits,
        requirements = excluded.requirements
    WHERE opportunities.eligibility = '[]'
      AND opportunities.benefits = '[]'
      AND opportunities.requirements = '[]'
`);

const saveOpportunities = db.transaction(() => {
    for (const opportunity of opportunities) {
        insertOpportunity.run(
            opportunity.id,
            opportunity.name,
            opportunity.category,
            opportunity.description,
            opportunity.overview,
            JSON.stringify(opportunity.eligibility),
            JSON.stringify(opportunity.benefits),
            JSON.stringify(opportunity.requirements)
        );
    }
});

saveOpportunities();

// FORMAT DATABASE RECORDS
function formatOpportunity(row) {
    if (!row) return null;

    return {
        ...row,
        eligibility: JSON.parse(row.eligibility || "[]"),
        benefits: JSON.parse(row.benefits || "[]"),
        requirements: JSON.parse(row.requirements || "[]")
    };
}

// BACKEND TEST
app.get("/api", (req, res) => {
    res.json({
        message: "ScholarPath backend is running!"
    });
});

// GET ALL OPPORTUNITIES
app.get("/api/opportunities", (req, res) => {
    const rows = db.prepare("SELECT * FROM opportunities").all();
    res.json(rows.map(formatOpportunity));
});

// GET ONE OPPORTUNITY
app.get("/api/opportunities/:id", (req, res) => {
    const row = db.prepare(
        "SELECT * FROM opportunities WHERE id = ?"
    ).get(req.params.id);

    if (!row) {
        return res.status(404).json({
            error: "Opportunity not found."
        });
    }

    res.json(formatOpportunity(row));
});

// SAVE AN OPPORTUNITY
app.post("/api/saved-opportunities", (req, res) => {
    const { opportunity_id, client_id } = req.body;

    if (!opportunity_id || !client_id) {
        return res.status(400).json({
            error: "Opportunity ID and client ID are required."
        });
    }

    const opportunity = db.prepare(
        "SELECT id FROM opportunities WHERE id = ?"
    ).get(opportunity_id);

    if (!opportunity) {
        return res.status(404).json({
            error: "Opportunity not found."
        });
    }

    const existing = db.prepare(`
        SELECT id FROM saved_opportunities
        WHERE opportunity_id = ? AND client_id = ?
    `).get(opportunity_id, client_id);

    if (!existing) {
        db.prepare(`
            INSERT INTO saved_opportunities (opportunity_id, client_id)
            VALUES (?, ?)
        `).run(opportunity_id, client_id);
    }

    res.status(201).json({
        message: "Opportunity saved successfully."
    });
});

// GET SAVED OPPORTUNITIES
app.get("/api/saved-opportunities", (req, res) => {
    const clientId = req.query.client_id;

    if (!clientId) {
        return res.status(400).json({
            error: "Client ID is required."
        });
    }

    const saved = db.prepare(`
        SELECT opportunities.*
        FROM saved_opportunities
        JOIN opportunities
        ON saved_opportunities.opportunity_id = opportunities.id
        WHERE saved_opportunities.client_id = ?
        ORDER BY saved_opportunities.created_at DESC
    `).all(clientId);

    res.json(saved.map(formatOpportunity));
});

// REMOVE A SAVED OPPORTUNITY
app.delete("/api/saved-opportunities/:id", (req, res) => {
    const clientId = req.query.client_id;

    if (!clientId) {
        return res.status(400).json({
            error: "Client ID is required."
        });
    }

    const result = db.prepare(`
        DELETE FROM saved_opportunities
        WHERE opportunity_id = ? AND client_id = ?
    `).run(req.params.id, clientId);

    res.json({
        message: result.changes
            ? "Opportunity removed successfully."
            : "Saved opportunity not found."
    });
});

// CONTACT FORM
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

// START SERVER
app.listen(PORT, () => {
    console.log(`ScholarPath backend running at http://localhost:${PORT}`);
});
