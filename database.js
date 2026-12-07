
const sqlite3 = require("sqlite3").verbose();
const path = require("path");
const fs = require("fs");


// =====================================
// 1. DATABASE FILE LOCATION
// =====================================

// Make sure the database folder exists
fs.mkdirSync(path.join(__dirname, "database"), { recursive: true });

const dbPath = path.join(
    __dirname,
    "database",
    "submissions.db"
);


// =====================================
// 2. CONNECT TO SQLITE DATABASE
// =====================================

const db = new sqlite3.Database(dbPath, (err) => {

    if (err) {
        console.error("Database connection failed:", err.message);
    } else {
        console.log("Connected to SQLite database successfully!");
    }

});


// =====================================
// 3. CREATE SUBMISSIONS TABLE
// =====================================

db.serialize(() => {

db.run(`
    CREATE TABLE IF NOT EXISTS submissions (

        id INTEGER PRIMARY KEY AUTOINCREMENT,

        project_title TEXT NOT NULL,

        github_url TEXT NOT NULL,

        summary TEXT NOT NULL,

        status TEXT NOT NULL DEFAULT 'Pending',

        feedback TEXT DEFAULT '',

        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,

        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP

    )
`, (err) => {

    if (err) {
        console.error("Table creation failed:", err.message);
    } else {
        console.log("Submissions table is ready.");
    }

});


// =====================================
// 3b. LOCAL DEMO DATA (only when table is empty)
// =====================================

const demoData = [
    ["Student Management System", "https://github.com/octocat/Hello-World",
     "CRUD app for managing student records.", "Pending", ""],
    ["Online Shopping Cart", "https://github.com/octocat/Spoon-Knife",
     "Cart and checkout flow for a small store.", "Approved", ""],
    ["Sales Dashboard", "https://github.com/octocat/git-consortium",
     "Monthly sales charts and export to CSV.", "Changes Requested",
     "Please add input validation and improve the mobile layout."]
];

db.get("SELECT COUNT(*) AS total FROM submissions", (err, row) => {

    if (err || row.total > 0) return;

    const stmt = db.prepare(`
        INSERT INTO submissions
        (project_title, github_url, summary, status, feedback)
        VALUES (?, ?, ?, ?, ?)
    `);

    demoData.forEach(item => stmt.run(item));

    stmt.finalize(() => console.log("Demo data inserted."));
});

});


// =====================================
// 4. EXPORT DATABASE CONNECTION
// =====================================

module.exports = db;
