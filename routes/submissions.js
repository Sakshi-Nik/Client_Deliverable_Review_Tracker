
// Import Express
const express = require("express");
const router = express.Router();

// Import SQLite database
const db = require("../database");


// =====================================
// 1. POST API - CREATE SUBMISSION
// =====================================

router.post("/", (req, res) => {

    const { project_title, github_url, summary } = req.body;

    // Validate required fields
    if (
        typeof project_title !== "string" ||
        typeof github_url !== "string" ||
        typeof summary !== "string" ||
        !project_title.trim() ||
        !github_url.trim() ||
        !summary.trim()
    ) {
        return res.status(400).json({
            success: false,
            message: "All fields are required."
        });
    }

    const title = project_title.trim();
    const repository = github_url.trim();
    const projectSummary = summary.trim();

    // Validate GitHub repository URL
    let parsedUrl;

    try {
        parsedUrl = new URL(repository);
    } catch (error) {
        return res.status(400).json({
            success: false,
            message: "Invalid GitHub repository URL."
        });
    }

    const validPath =
        /^\/[A-Za-z0-9-]+\/[A-Za-z0-9_.-]+\/?$/.test(
            parsedUrl.pathname.replace(/\.git\/?$/, "")
        );

    const validGitHubUrl =
        parsedUrl.protocol === "https:" &&
        parsedUrl.hostname === "github.com" &&
        !parsedUrl.port &&
        !parsedUrl.username &&
        !parsedUrl.password &&
        !parsedUrl.search &&
        !parsedUrl.hash &&
        validPath;

    if (!validGitHubUrl) {
        return res.status(400).json({
            success: false,
            message: "Please enter a valid GitHub repository URL."
        });
    }

    // Insert project into database
    const sql = `
        INSERT INTO submissions
        (project_title, github_url, summary, status)
        VALUES (?, ?, ?, 'Pending')
    `;

    db.run(
        sql,
        [title, repository, projectSummary],
        function(err) {

            if (err) {
                console.error("Submission error:", err.message);

                return res.status(500).json({
                    success: false,
                    message: "Failed to save submission."
                });
            }

            return res.status(201).json({
                success: true,
                message: "Project submitted successfully!",
                submissionId: this.lastID,
                status: "Pending"
            });

        }
    );

});


// =====================================
// 2. GET API - FETCH ALL SUBMISSIONS
// =====================================

router.get("/", (req, res) => {

    const sql = `
        SELECT *
        FROM submissions
        ORDER BY created_at DESC
    `;

    db.all(sql, [], (err, rows) => {

        if (err) {
            console.error("Fetch error:", err.message);

            return res.status(500).json({
                success: false,
                message: "Failed to fetch submissions."
            });
        }

        return res.status(200).json({
            success: true,
            count: rows.length,
            submissions: rows
        });

    });

});


// =====================================
// 3. PATCH API - UPDATE PROJECT REVIEW
// =====================================

router.patch("/:id/review", (req, res) => {

    const id = Number(req.params.id);

    const { status, feedback } = req.body;

    // Validate submission ID
    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            success: false,
            message: "Invalid submission ID."
        });
    }

    // Validate status
    if (!["Approved", "Changes Requested"].includes(status)) {
        return res.status(400).json({
            success: false,
            message: "Invalid review status."
        });
    }

    // Validate feedback type
    if (feedback !== undefined && typeof feedback !== "string") {
        return res.status(400).json({
            success: false,
            message: "Feedback must be text."
        });
    }

    const reviewFeedback = feedback ? feedback.trim() : "";

    // Feedback is compulsory for change requests
    if (status === "Changes Requested" && !reviewFeedback) {
        return res.status(400).json({
            success: false,
            message: "Feedback is required when requesting changes."
        });
    }

    // Update review in database
    const sql = `
        UPDATE submissions
        SET status = ?,
            feedback = ?,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
    `;

    db.run(
        sql,
        [status, reviewFeedback, id],
        function(err) {

            if (err) {
                console.error("Review update error:", err.message);

                return res.status(500).json({
                    success: false,
                    message: "Failed to update review."
                });
            }

            if (this.changes === 0) {
                return res.status(404).json({
                    success: false,
                    message: "Submission not found."
                });
            }

            return res.status(200).json({
                success: true,
                message: "Review updated successfully!",
                status: status,
                feedback: reviewFeedback
            });

        }
    );

});


// Export router
module.exports = router;
