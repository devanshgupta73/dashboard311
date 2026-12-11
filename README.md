# City 311 Dashboard

Read [PS.md](PS.md) for the challenge and [START-HERE.md](START-HERE.md) for a quick walkthrough.

I put the borough counts on a page for the morning operations meeting.
The desk can narrow it down to a single problem or borough.

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Open http://127.0.0.1:8000/ from the computer serving the folder. The
bundled file is a sample from NYC Open Data. Use **Open CSV** for another
extract with the same columns. The browser reads that file locally.
The bundled file holds the first 2,000 requests from each of four days, so it only covers the early part of each day.

The table is a quick look at recent requests. The closure figures and
timeline still need a second look. See [my notes](DEVLOG.md) and
[data source](DATA_SOURCE.md).
<<<<<<< HEAD
=======


## Person 3: Trust & Verification module

Open the main dashboard and select **Trust & Verification** in the header, or open `person3.html` directly. The prototype includes these seven working frontend features:

1. **GPS location capture** using the browser Geolocation API.
2. **Photo evidence upload** with file validation, compression and preview.
3. **Duplicate complaint detection** by matching category plus either normalized area name or GPS distance within 250 metres. A warning appears before submission and matching complaint IDs are saved with the report.
4. **Suspicious complaint flags** for repeat email submissions, missing/low-accuracy GPS and very short descriptions.
5. **Admin review** with flagged reports shown first, plus approve/reject actions and a rejection reason.
6. **Complaint tracking** using a generated C311 reference ID. Admins can move approved reports through In Progress and Resolved.
7. **Demo email OTP** with a five-minute expiry. The code is displayed in the page for demonstration; no email is sent.
8. **Camera and gallery evidence** with separate actions, preview, image validation and compression. Camera capture depends on browser/device support; mobile browsers generally provide the best experience.
9. **Department routing preview** maps complaint categories to a suggested Indore civic department and stores that department with the report.
10. **Department-wise admin queue** lets the demo reviewer filter complaints by the suggested department.

### Run the project

From the extracted project folder run:

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Open `http://127.0.0.1:8000/` and click **Trust & Verification**. Use `http://127.0.0.1:8000/person3.html` to open the module directly. GPS permission works on localhost in modern browsers.

### Prototype limitations

This is a **frontend demonstration**, not a production identity or fraud-prevention service. Complaint records and compressed photos are stored in the current browser's `localStorage`; they are not shared across devices or team members. OTP is simulated and does not prove email ownership. GPS and photos are supporting evidence, not proof that a complaint is genuine. Admin actions are demo actions without authentication. Department names and category mapping are prototype suggestions, not a live IMC integration or confirmation of official responsibility. No complaint is transmitted to a government authority. Connect the module to Person 2's Flask API, database, real email/SMS provider and authenticated admin role; obtain official API access or an agreement before forwarding real public submissions.


## Flask API + SQLite (local prototype)

The Trust & Verification module now uses the Flask REST API for complaint creation, listing, lookup, and status updates. SQLite stores complaint records in `city311.db` (created automatically on first run).

### Run locally

```bash
python -m pip install -r requirements.txt
python app.py
```

Open `http://127.0.0.1:5000/`. The API health check is `GET /api/health`.

### API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Check API status |
| GET | `/api/departments` | Read demo category-to-department mapping |
| GET | `/api/complaints` | List complaints |
| POST | `/api/complaints` | Create a complaint (JSON) |
| GET | `/api/complaints/<id>` | Track a complaint |
| PATCH | `/api/complaints/<id>` | Update status/admin note/department |
| GET | `/api/stats` | Complaint counts |

### Current limitations

- Email OTP remains a browser-only demo. No email or SMS is sent.
- GPS uses the browser Geolocation API; coordinates are stored with the complaint.
- Evidence images are stored as compressed data URLs in SQLite for this small prototype. Use private object storage for production.
- Department routing is a configurable demo mapping, not a live government connection. Real authority integration requires official approval, API credentials, and security review.
- Admin endpoints are not authenticated. Do not expose this prototype publicly with real citizen data.
>>>>>>> fea9a6b3999b3a9ca1842637b35ce396b8349d5f
