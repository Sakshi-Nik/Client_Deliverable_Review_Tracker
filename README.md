# Client Deliverable Review Tracker

A small full-stack web app for a remote software team. Developers submit a
GitHub repository for review; reviewers mark it **Approved** or
**Changes Requested** (feedback is mandatory for changes). Everything is stored
in SQLite, so records survive a server restart.

**Stack:** HTML, CSS, JavaScript (frontend) · Node.js + Express 5 · SQLite (`sqlite3`)

## Features

- **Developer screen** – submit project title, GitHub repository URL and summary; see all submissions with their status and reviewer feedback.
- **Reviewer screen** – list of submissions with stats, search and status filter; buttons for *Approve* and *Request Changes*.
- **Server-side validation** – required fields, strict GitHub URL check (`https://github.com/<owner>/<repo>` only), valid review status, feedback required for *Changes Requested*.
- **Persistence** – one SQLite table (`submissions`) in `database/submissions.db`.
- **Demo data** – 3 sample submissions are inserted automatically the first time the database is empty.

## Requirements

- Node.js 18 or newer
- npm

## Local setup

```bash
git clone https://github.com/Sakshi-Nik/Client_Deliverable_Review_Tracker.git
cd Client_Deliverable_Review_Tracker
npm install
npm start
```

Open **http://localhost:5000** in the browser.
To use another port: `PORT=3000 npm start` (macOS/Linux) or `set PORT=3000 && npm start` (Windows CMD).

To reset the data, stop the server and delete `database/submissions.db`; demo data is re-created on next start.

## REST API

| Method | Endpoint                      | Purpose                                   |
| ------ | ----------------------------- | ----------------------------------------- |
| POST   | `/api/submissions`            | Create a submission (saved as `Pending`)  |
| GET    | `/api/submissions`            | List all submissions                      |
| PATCH  | `/api/submissions/:id/review` | Set `Approved` or `Changes Requested`     |

Examples:

```bash
curl -X POST http://localhost:5000/api/submissions -H "Content-Type: application/json" \
  -d '{"project_title":"My App","github_url":"https://github.com/octocat/Hello-World","summary":"Short summary"}'

curl -X PATCH http://localhost:5000/api/submissions/1/review -H "Content-Type: application/json" \
  -d '{"status":"Changes Requested","feedback":"Please add tests."}'
```

## How to test both review outcomes (in the browser)

**Outcome 1 – Approved**
1. Go to **Developer Dashboard** and submit a project with a valid URL such as `https://github.com/octocat/Hello-World`. A success message appears and it shows as **Pending**.
2. Go to **Reviewer Dashboard**, find the project and click **Approve**.
3. The status changes to **Approved**. Refresh the page – it stays Approved.

**Outcome 2 – Changes Requested**
1. Submit another project the same way.
2. In the Reviewer Dashboard click **Request Changes** with the feedback box **empty** – you get a warning and nothing is saved (the server also rejects it with HTTP 400).
3. Type feedback (e.g. `Please add unit tests`) and click **Request Changes** again.
4. The status becomes **Changes Requested**. Open the **Developer Dashboard** – the feedback appears next to the project.

**Other checks**
- Submit the URL `https://gitlab.com/a/b` or `not a url` – the server rejects it (HTTP 400).
- Stop the server (`Ctrl+C`), run `npm start` again – all records and statuses are still there.

## Project structure

```
server.js            Express app, middleware, error handling
database.js          SQLite connection, table creation, demo data
routes/submissions.js  The 3 REST endpoints + validation
public/              index.html, style.css, script.js (both screens)
database/            submissions.db is created here at runtime
TEST_LOG.md          Test log with a bug found and fixed
```