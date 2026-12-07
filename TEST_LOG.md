# Test Log

**Environment:** Node v22, Express 5, sqlite3 v6, fresh database (demo data only), port 5057.
Tests run with `curl` against the REST API, plus a browser check (Playwright/Chromium) of both screens.

## Results summary

| # | Requirement | Expected | Result |
|---|-------------|----------|--------|
| 1 | Invalid GitHub URL rejected | HTTP 400 | PASS |
| 1b | Valid URL saved as Pending | HTTP 201, status Pending | PASS |
| 2 | Feedback required for Changes Requested | HTTP 400 when empty/whitespace; 200 with feedback | PASS |
| 3 | Approval saved | HTTP 200, status Approved | PASS |
| 4 | Records survive server restart | Same records after restart | PASS |

## Raw output

```
### Test 1: invalid GitHub URLs are rejected
https://gitlab.com/a/b             -> {"success":false,"message":"Please enter a valid GitHub repository URL."} [HTTP 400]
not a url                          -> {"success":false,"message":"Invalid GitHub repository URL."} [HTTP 400]
https://github.com/onlyuser        -> {"success":false,"message":"Please enter a valid GitHub repository URL."} [HTTP 400]
http://github.com/a/b              -> {"success":false,"message":"Please enter a valid GitHub repository URL."} [HTTP 400]
https://github.com/a/b?x=1         -> {"success":false,"message":"Please enter a valid GitHub repository URL."} [HTTP 400]
javascript:alert(1)                -> {"success":false,"message":"Please enter a valid GitHub repository URL."} [HTTP 400]

### Test 1b: valid URL is saved as Pending
{"success":true,"message":"Project submitted successfully!","submissionId":4,"status":"Pending"} [HTTP 201]
{"success":true,"message":"Project submitted successfully!","submissionId":5,"status":"Pending"} [HTTP 201]

### Test 2: feedback required for Changes Requested
{"success":false,"message":"Feedback is required when requesting changes."} [HTTP 400]
{"success":true,"message":"Review updated successfully!","status":"Changes Requested","feedback":"Please add unit tests."} [HTTP 200]

### Test 3: approval is saved
{"success":true,"message":"Review updated successfully!","status":"Approved","feedback":""} [HTTP 200]

### Test 5: malformed JSON (see Bug 2)
{"success":false,"message":"Request body is not valid JSON."} [HTTP 400]

### Records BEFORE restart
4 Test App | Changes Requested | Please add unit tests.
5 Test App 2 | Approved | 
1 Student Management System | Pending | 
2 Online Shopping Cart | Approved | 
3 Sales Dashboard | Changes Requested | Please add input validation and improve the mobile layout.

### (server stopped and started again)

### Test 4: records AFTER restart (compare with BEFORE)
4 Test App | Changes Requested | Please add unit tests.
5 Test App 2 | Approved | 
1 Student Management System | Pending | 
2 Online Shopping Cart | Approved | 
3 Sales Dashboard | Changes Requested | Please add input validation and improve the mobile layout.
```

## Bugs found and fixed

### Bug 1 (main) – Developer "My Project Submissions" table never loaded
- **Found:** while testing the Developer screen, the table stayed on "Loading submissions..." forever and the **Refresh** button did nothing. Browser console: `ReferenceError: loadDeveloperSubmissions is not defined`.
- **Cause:** `index.html` calls `loadDeveloperSubmissions()` but the function was never written in `public/script.js`, so developers could not see their status or reviewer feedback.
- **Fix:** added `loadDeveloperSubmissions()` (fetches `GET /api/submissions` and fills `#developerSubmissionsTable`) and call it on page load, when the Developer tab opens, after a new submission, and after a review.
- **Verified:** developer table shows 3 demo rows, grows to 4 after a new submission, Refresh works, no page errors.

### Bug 2 – Malformed JSON returned HTTP 500
- **Found:** `curl -X POST ... -d '{bad'` returned `500 Internal server error` (a client mistake reported as a server failure).
- **Fix:** in `server.js` the error handler now detects `err.type === "entity.parse.failed"` and returns HTTP 400 with "Request body is not valid JSON."
- **Verified:** same request now returns `HTTP 400` (see Test 5 above).
