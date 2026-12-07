// Store all submissions received from the database
let allSubmissions = [];


// =====================================
// 1. SWITCH BETWEEN DASHBOARDS
// =====================================

function showSection(sectionName, clickedButton) {

    document.getElementById("developer").style.display =
        sectionName === "developer" ? "block" : "none";

    document.getElementById("reviewer").style.display =
        sectionName === "reviewer" ? "block" : "none";

    document.getElementById("pageTitle").textContent =
        sectionName === "developer"
            ? "Developer Dashboard"
            : "Reviewer Dashboard";

    // Update active sidebar button
    document.querySelectorAll(".sidebar-link").forEach(button => {
        button.classList.remove("active");
    });

    if (clickedButton) {
        clickedButton.classList.add("active");
    }

    // Load fresh data for the dashboard that was opened
    if (sectionName === "reviewer") {
        loadSubmissions();
    } else {
        loadDeveloperSubmissions();
    }
}


// =====================================
// 2. POST API - SUBMIT PROJECT
// =====================================

document.getElementById("submissionForm").addEventListener(
    "submit",
    async function(event) {

        event.preventDefault();

        const projectTitle =
            document.getElementById("projectTitle").value.trim();

        const githubUrl =
            document.getElementById("githubUrl").value.trim();

        const summary =
            document.getElementById("summary").value.trim();

        const message =
            document.getElementById("submissionMessage");

        try {

            const response = await fetch("/api/submissions", {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    project_title: projectTitle,
                    github_url: githubUrl,
                    summary: summary
                })
            });

            const result = await response.json();

            message.textContent = result.message;
            message.style.color = result.success ? "green" : "red";

            if (result.success) {

                document.getElementById("submissionForm").reset();

                // Refresh both dashboards
                await loadSubmissions();
                await loadDeveloperSubmissions();
            }

        } catch (error) {

            console.error("Submission error:", error);

            message.textContent = "Unable to submit project.";
            message.style.color = "red";
        }

    }
);


// =====================================
// 3. GET API - LOAD ALL SUBMISSIONS
// =====================================

async function loadSubmissions() {

    const tableBody =
        document.getElementById("submissionsTable");

    tableBody.innerHTML = `
        <tr>
            <td colspan="6" class="empty-message">
                Loading submissions...
            </td>
        </tr>
    `;

    try {

        const response = await fetch("/api/submissions");

        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(result.message || "Unable to load submissions.");
        }

        allSubmissions = result.submissions || [];

        // Update statistics
        updateStatistics();

        // Display table
        filterSubmissions();

    } catch (error) {

        console.error("Loading error:", error);

        tableBody.innerHTML = `
            <tr>
                <td colspan="6" class="empty-message">
                    Unable to load submissions. Please try again.
                </td>
            </tr>
        `;
    }
}


// =====================================
// 3b. GET API - LOAD DEVELOPER SUBMISSIONS
// (BUG FIX: this function was called by the Refresh button
//  in index.html but was never defined)
// =====================================

async function loadDeveloperSubmissions() {

    const tableBody =
        document.getElementById("developerSubmissionsTable");

    try {

        const response = await fetch("/api/submissions");
        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(result.message || "Unable to load submissions.");
        }

        const submissions = result.submissions || [];

        if (submissions.length === 0) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="5" class="empty-message">
                        No submissions yet.
                    </td>
                </tr>
            `;
            return;
        }

        tableBody.innerHTML = "";

        submissions.forEach(submission => {

            const row = document.createElement("tr");

            row.innerHTML = `
                <td><strong>${escapeHTML(submission.project_title)}</strong></td>
                <td>
                    <a href="${escapeHTML(submission.github_url)}"
                       target="_blank" rel="noopener noreferrer">
                        View Repository
                    </a>
                </td>
                <td>${escapeHTML(submission.summary)}</td>
                <td>
                    <span class="status ${getStatusClass(submission.status)}">
                        ${escapeHTML(submission.status)}
                    </span>
                </td>
                <td>${escapeHTML(submission.feedback || "No feedback yet.")}</td>
            `;

            tableBody.appendChild(row);
        });

    } catch (error) {

        console.error("Developer loading error:", error);

        tableBody.innerHTML = `
            <tr>
                <td colspan="5" class="empty-message">
                    Unable to load submissions. Please try again.
                </td>
            </tr>
        `;
    }
}


// =====================================
// 4. UPDATE DASHBOARD STATISTICS
// =====================================

function updateStatistics() {

    const total = allSubmissions.length;

    const pending = allSubmissions.filter(
        submission => submission.status === "Pending"
    ).length;

    const approved = allSubmissions.filter(
        submission => submission.status === "Approved"
    ).length;

    const changesRequested = allSubmissions.filter(
        submission => submission.status === "Changes Requested"
    ).length;

    document.getElementById("totalCount").textContent = total;

    document.getElementById("pendingCount").textContent = pending;

    document.getElementById("approvedCount").textContent = approved;

    document.getElementById("changesCount").textContent = changesRequested;
}


// =====================================
// 5. SEARCH AND FILTER SUBMISSIONS
// =====================================

function filterSubmissions() {

    const searchText =
        document.getElementById("searchInput").value.toLowerCase().trim();

    const selectedStatus =
        document.getElementById("statusFilter").value;

    const filteredSubmissions = allSubmissions.filter(submission => {

        const matchesSearch =
            submission.project_title.toLowerCase().includes(searchText) ||
            submission.github_url.toLowerCase().includes(searchText) ||
            submission.summary.toLowerCase().includes(searchText);

        const matchesStatus =
            selectedStatus === "All" ||
            submission.status === selectedStatus;

        return matchesSearch && matchesStatus;
    });

    displaySubmissions(filteredSubmissions);
}


// =====================================
// 6. DISPLAY SUBMISSIONS IN TABLE
// =====================================

function displaySubmissions(submissions) {

    const tableBody =
        document.getElementById("submissionsTable");

    tableBody.innerHTML = "";

    if (submissions.length === 0) {

        tableBody.innerHTML = `
            <tr>
                <td colspan="6" class="empty-message">
                    No project submissions found.
                </td>
            </tr>
        `;

        return;
    }

    submissions.forEach(submission => {

        const row = document.createElement("tr");

        const statusClass = getStatusClass(submission.status);

        row.innerHTML = `
            <td>
                <strong>${escapeHTML(submission.project_title)}</strong>
            </td>

            <td>
                <a href="${escapeHTML(submission.github_url)}"
                   target="_blank"
                   rel="noopener noreferrer">
                    View Repository
                </a>
            </td>

            <td>${escapeHTML(submission.summary)}</td>

            <td>
                <span class="status ${statusClass}">
                    ${escapeHTML(submission.status)}
                </span>
            </td>

            <td>
                <textarea
                    class="feedback-input"
                    id="feedback-${submission.id}"
                    placeholder="Enter review feedback"
                ></textarea>
            </td>

            <td>
                <div class="action-buttons">

                    <button
                        class="btn-approve"
                        onclick="reviewSubmission(${submission.id}, 'Approved')">
                        Approve
                    </button>

                    <button
                        class="btn-changes"
                        onclick="reviewSubmission(${submission.id}, 'Changes Requested')">
                        Request Changes
                    </button>

                </div>
            </td>
        `;

        tableBody.appendChild(row);

    });
}


// =====================================
// 7. GET STATUS CSS CLASS
// =====================================

function getStatusClass(status) {

    if (status === "Pending") {
        return "pending";
    }

    if (status === "Approved") {
        return "approved";
    }

    if (status === "Changes Requested") {
        return "changes-requested";
    }

    return "";
}


// =====================================
// 8. PATCH API - UPDATE REVIEW
// =====================================

async function reviewSubmission(id, status) {

    const feedbackInput =
        document.getElementById(`feedback-${id}`);

    const feedback = feedbackInput.value.trim();

    // Feedback is compulsory for change requests
    if (status === "Changes Requested" && !feedback) {

        alert("Please enter feedback before requesting changes.");

        feedbackInput.focus();

        return;
    }

    try {

        const response = await fetch(`/api/submissions/${id}/review`, {

            method: "PATCH",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                status: status,
                feedback: feedback
            })

        });

        const result = await response.json();

        alert(result.message);

        if (result.success) {
            await loadSubmissions();
            await loadDeveloperSubmissions();
        }

    } catch (error) {

        console.error("Review error:", error);

        alert("Unable to update project review.");
    }
}


// =====================================
// 9. ESCAPE HTML
// =====================================

function escapeHTML(value) {

    const div = document.createElement("div");

    div.textContent = String(value ?? "");

    return div.innerHTML;
}


// =====================================
// 10. LOAD DASHBOARD WHEN PAGE OPENS
// =====================================

document.addEventListener("DOMContentLoaded", function() {

    loadSubmissions();
    loadDeveloperSubmissions();

});