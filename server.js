
const express = require("express");
const path = require("path");

// Import database connection
const db = require("./database");

// Import submission routes
const submissionRoutes = require("./routes/submissions");

const app = express();


// =====================================
// 1. MIDDLEWARE
// =====================================

// Parse JSON request data
app.use(express.json());

// Serve frontend files
app.use(express.static(path.join(__dirname, "public")));


// =====================================
// 2. API ROUTES
// =====================================

app.use("/api/submissions", submissionRoutes);


// =====================================
// 3. HEALTH CHECK API
// =====================================

app.get("/api/health", (req, res) => {

    res.status(200).json({
        success: true,
        message: "Client Deliverable Review Tracker API is running!"
    });

});


// =====================================
// 4. HANDLE UNKNOWN API ROUTES
// =====================================

app.use("/api", (req, res) => {

    res.status(404).json({
        success: false,
        message: "API endpoint not found."
    });

});


// =====================================
// 5. HANDLE SERVER ERRORS
// =====================================

app.use((err, req, res, next) => {

    // BUG FIX: malformed JSON used to return 500; it is a client error
    if (err.type === "entity.parse.failed") {
        return res.status(400).json({
            success: false,
            message: "Request body is not valid JSON."
        });
    }

    console.error("Server error:", err.message);

    res.status(500).json({
        success: false,
        message: "Internal server error."
    });

});


// =====================================
// 6. START SERVER
// =====================================

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {

    console.log("--------------------------------------");
    console.log("Client Deliverable Review Tracker");
    console.log(`Server running at http://localhost:${PORT}`);
    console.log("--------------------------------------");

});
