<<<<<<< HEAD
# City 311 Dashboard + Indore Civic Backend Integration Guide

This project combines the redesigned **City 311 Operations Dashboard** (Dark/Light AppShell UI, `index.html`, `pages/*.html`) with the **Flask + SQLite backend** (`app.py`).

## Project Files

- `app.py` — Flask API & static server backed by SQLite (`city311.db`)
- `requirements.txt` — Python dependency (`flask`)
- `index.html` — Morning Operations Analytics Dashboard (22 Indore zones, GPS detection, 6 KPI cards, 4 priority insights, 4 interactive charts, aging/workload panels, filterable table + modal)
- `counts.js`, `charts.js`, `csv.js`, `board.js` — Dataset parser, Indore 22-zone + Indian department mapper, SVG charts, and dashboard controller
- `js/api.js` — Centralized API client with automatic `/api/health` detection and session/demo fallbacks
- `pages/complaints.html` + `js/complaints.js` — Citizen Complaint intake with GPS reverse geocoding, live department routing, live duplicate alert (`<= 250m` or matching category + area), client-side image compression, and risk flags
- `pages/tracking.html` + `js/tracking.js` — Complaint tracking by ID (`C311-*` in SQLite or `DEMO-311-*` demo records)
- `pages/admin.html` + `js/admin.js` — Admin Verification queue with status + department filtering, risk flag pills, duplicate links, required rejection notes, and officer assignment
- `pages/officer.html` + `js/officer.js` — Officer Portal with Accept / In Progress / Resolve + field notes synced via `PATCH /api/complaints/<id>`
- `pages/login.html`, `pages/signup.html`, `pages/verify-otp.html`, `pages/profile.html` — Frontend-only auth & profile workflows (no real OTP or auth server wired yet)

## Running Locally

### Option 1: Full Stack (Flask + SQLite Persistence)

```bash
pip install -r requirements.txt
python app.py
```

Then open `http://127.0.0.1:5000` in your browser.

`js/api.js` probes `/api/health` (or `http://127.0.0.1:5000/api/health` when the frontend is served from a separate local port such as Live Server). When Flask responds `200 OK`, Citizen submissions, Tracking, Admin verification/assignment, Officer field updates, and GPS reverse geocoding persist to `city311.db`.

### Option 2: Frontend-Only Static Server

If you run only a static web server (`npx serve .` or `python -m http.server 8000`) without `app.py`, the dashboard analytics still run completely from `data/requests.csv`, and citizen/admin/officer flows safely fall back to session-only demo data with clear UI notices.

## Flask API Endpoints (`app.py`)

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/health` | Backend health check (`{ "ok": true, "db": "city311.db" }`) |
| `GET` | `/api/departments` | Category-to-Indian municipal department routing list |
| `GET` | `/api/gps/zones` | Coordinates for the 22 Indore municipal zones |
| `GET` | `/api/gps/reverse?lat=..&lng=..` | Nearest Indore zone/locality lookup for captured GPS coordinates |
| `GET` | `/api/complaints` | List complaints stored in SQLite (supports `status` and `category` filters) |
| `POST` | `/api/complaints` | Store a new citizen complaint with department, `gps`, `photo`, `flags`, and `duplicateIds` |
| `GET` | `/api/complaints/<id>` | Fetch single complaint record for Citizen Tracking |
| `PATCH` | `/api/complaints/<id>` | Update `status`, `verificationStatus`, `officerStatus`, `assignedOfficer`, `adminNote`, `fieldNotes`, or `timeline` |
| `GET` | `/api/stats` | Aggregated SQLite complaint counts by status and category |

## Future Backend Expansion Boundaries

- **Authentication & OTP (`login.html`, `signup.html`, `verify-otp.html`, `profile.html`)**: Currently frontend-only (`API_CONFIG.enableAuthApi = false` in `js/api.js`). No real OTP SMS/email is sent and no passwords are verified server-side.
- **Sample Analytics Dataset (`data/requests.csv`)**: Uses the 8,000-row August 2026 NYC 311 sample extract mapped deterministically to Indore Municipal's 22 zones and civic departments for demonstration. Real municipal feeds can replace `data/requests.csv` or connect via `/api/requests`.
=======
# City 311 API quick guide

## Start

```powershell
python -m pip install -r requirements.txt
python app.py
```

Keep the terminal open. Visit `http://127.0.0.1:5000/api/health` to confirm the server is running.

## Test with PowerShell

```powershell
Invoke-RestMethod http://127.0.0.1:5000/api/health
Invoke-RestMethod http://127.0.0.1:5000/api/departments
Invoke-RestMethod http://127.0.0.1:5000/api/complaints
```

The browser module now sends new complaints to `POST /api/complaints`, loads records from `GET /api/complaints`, updates admin status through `PATCH /api/complaints/<id>`, and tracks a complaint through `GET /api/complaints/<id>`.

## Important

The OTP remains simulated and the government authority connection is not live. Add real email/SMS provider credentials only through server-side environment variables, never in browser JavaScript. Protect admin routes with authentication before using real citizen information.
>>>>>>> fea9a6b3999b3a9ca1842637b35ce396b8349d5f
