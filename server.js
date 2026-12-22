
const express = require("express");
const cors = require("cors");
const { Pool } = require("pg");

const app = express();
const PORT = process.env.PORT || 3000;

// MIDDLEWARE
app.use(cors());
app.use(express.json());

// NEON POSTGRESQL DATABASE
if (!process.env.DATABASE_URL) {
    console.error("DATABASE_URL is missing.");
    process.exit(1);
}

const db = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: {
        rejectUnauthorized: false
    }
});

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

// CREATE TABLES AND INITIALIZE DATABASE
async function initializeDatabase() {
    await db.query(`
        CREATE TABLE IF NOT EXISTS messages (
            id SERIAL PRIMARY KEY,
            name TEXT NOT NULL,
            email TEXT NOT NULL,
            message TEXT NOT NULL,
            created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
        )
    `);

    await db.query(`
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

    await db.query(`
        CREATE TABLE IF NOT EXISTS saved_opportunities (
            id SERIAL PRIMARY KEY,
            opportunity_id TEXT NOT NULL REFERENCES opportunities(id) ON DELETE CASCADE,
            client_id TEXT NOT NULL,
            created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
        )
    `);

    await db.query(`
        CREATE UNIQUE INDEX IF NOT EXISTS unique_saved_opportunity
        ON saved_opportunities (opportunity_id, client_id)
    `);

    // INSERT THE SIX SAMPLE OPPORTUNITIES
    for (const opportunity of opportunities) {
        await db.query(`
            INSERT INTO opportunities (
                id, name, category, description, overview,
                eligibility, benefits, requirements
            )
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
            ON CONFLICT (id) DO UPDATE SET
                name = EXCLUDED.name,
                category = EXCLUDED.category,
                description = EXCLUDED.description,
                overview = EXCLUDED.overview,
                eligibility = EXCLUDED.eligibility,
                benefits = EXCLUDED.benefits,
                requirements = EXCLUDED.requirements
            WHERE opportunities.eligibility = '[]'
              AND opportunities.benefits = '[]'
              AND opportunities.requirements = '[]'
        `, [
            opportunity.id,
            opportunity.name,
            opportunity.category,
            opportunity.description,
            opportunity.overview,
            JSON.stringify(opportunity.eligibility),
            JSON.stringify(opportunity.benefits),
            JSON.stringify(opportunity.requirements)
        ]);
    }

    console.log("ScholarPath database initialized.");
}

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
app.get("/api/opportunities", async (req, res, next) => {
    try {
        const result = await db.query(
            "SELECT * FROM opportunities ORDER BY name"
        );
        res.json(result.rows.map(formatOpportunity));
    } catch (error) {
        next(error);
    }
});

// GET ONE OPPORTUNITY
app.get("/api/opportunities/:id", async (req, res, next) => {
    try {
        const result = await db.query(
            "SELECT * FROM opportunities WHERE id = $1",
            [req.params.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                error: "Opportunity not found."
            });
        }

        res.json(formatOpportunity(result.rows[0]));
    } catch (error) {
        next(error);
    }
});

// SAVE AN OPPORTUNITY
app.post("/api/saved-opportunities", async (req, res, next) => {
    try {
        const { opportunity_id, client_id } = req.body;

        if (!opportunity_id || !client_id) {
            return res.status(400).json({
                error: "Opportunity ID and client ID are required."
            });
        }

        const opportunity = await db.query(
            "SELECT id FROM opportunities WHERE id = $1",
            [opportunity_id]
        );

        if (opportunity.rows.length === 0) {
            return res.status(404).json({
                error: "Opportunity not found."
            });
        }

        await db.query(`
            INSERT INTO saved_opportunities (opportunity_id, client_id)
            VALUES ($1, $2)
            ON CONFLICT (opportunity_id, client_id) DO NOTHING
        `, [opportunity_id, client_id]);

        res.status(201).json({
            message: "Opportunity saved successfully."
        });
    } catch (error) {
        next(error);
    }
});

// GET SAVED OPPORTUNITIES
app.get("/api/saved-opportunities", async (req, res, next) => {
    try {
        const clientId = req.query.client_id;

        if (!clientId) {
            return res.status(400).json({
                error: "Client ID is required."
            });
        }

        const result = await db.query(`
            SELECT opportunities.*
            FROM saved_opportunities
            JOIN opportunities
            ON saved_opportunities.opportunity_id = opportunities.id
            WHERE saved_opportunities.client_id = $1
            ORDER BY saved_opportunities.created_at DESC
        `, [clientId]);

        res.json(result.rows.map(formatOpportunity));
    } catch (error) {
        next(error);
    }
});

// REMOVE A SAVED OPPORTUNITY
app.delete("/api/saved-opportunities/:id", async (req, res, next) => {
    try {
        const clientId = req.query.client_id;

        if (!clientId) {
            return res.status(400).json({
                error: "Client ID is required."
            });
        }

        const result = await db.query(`
            DELETE FROM saved_opportunities
            WHERE opportunity_id = $1 AND client_id = $2
            RETURNING id
        `, [req.params.id, clientId]);

        res.json({
            message: result.rowCount
                ? "Opportunity removed successfully."
                : "Saved opportunity not found."
        });
    } catch (error) {
        next(error);
    }
});

// CONTACT FORM
app.post("/api/contact", async (req, res, next) => {
    try {
        const { name, email, message } = req.body;

        if (!name || !email || !message) {
            return res.status(400).json({
                error: "Please complete all fields."
            });
        }

        await db.query(`
            INSERT INTO messages (name, email, message)
            VALUES ($1, $2, $3)
        `, [name, email, message]);

        res.status(201).json({
            message: "Your message was received successfully."
        });
    } catch (error) {
        next(error);
    }
});

// SERVE THE WEBSITE FILES
app.use(express.static(__dirname));

// HANDLE SERVER ERRORS
app.use((error, req, res, next) => {
    console.error("Server error:", error);
    res.status(500).json({
        error: "Something went wrong. Please try again later."
    });
});

// START SERVER AFTER DATABASE INITIALIZATION
initializeDatabase()
    .then(() => {
        app.listen(PORT, () => {
            console.log(`ScholarPath is running on port ${PORT}`);
        });
    })
    .catch(error => {
        console.error("Database initialization failed:", error);
        process.exit(1);
    });
