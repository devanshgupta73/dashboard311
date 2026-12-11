from flask import Flask, jsonify, request, send_from_directory
from pathlib import Path
<<<<<<< HEAD
import json
import sqlite3
import time
import urllib.parse
import urllib.request
import uuid

BASE_DIR = Path(__file__).resolve().parent
DB_PATH = BASE_DIR / "city311.db"
app = Flask(__name__)
app.config["MAX_CONTENT_LENGTH"] = 8 * 1024 * 1024

# Indore 22 zones approximate GPS coordinates
=======
import json, sqlite3, time, urllib.request, urllib.parse

BASE_DIR = Path(__file__).resolve().parent
DB_PATH = BASE_DIR / 'city311.db'
app = Flask(__name__)
app.config['MAX_CONTENT_LENGTH'] = 8 * 1024 * 1024

# Indore ke 22 zones ke approximate GPS coordinates
>>>>>>> fea9a6b3999b3a9ca1842637b35ce396b8349d5f
INDORE_ZONE_COORDS = {
    "ZONE 01 · QILA MAIDAN & SADAR BAZAR": {"lat": 22.7244, "lng": 75.8472},
    "ZONE 02 · LALBAGH & RAJMOHALLA": {"lat": 22.7076, "lng": 75.8435},
    "ZONE 03 · NAGAR NIGAM & MG ROAD": {"lat": 22.7196, "lng": 75.8577},
    "ZONE 04 · SANGAM NAGAR & BAPAT SQUARE": {"lat": 22.7582, "lng": 75.8761},
    "ZONE 05 · SUKHLIYA & MR-10": {"lat": 22.7654, "lng": 75.8845},
    "ZONE 06 · SUBHASH NAGAR & PARDESHIPURA": {"lat": 22.7421, "lng": 75.8698},
    "ZONE 07 · VIJAY NAGAR & SCHEME 54": {"lat": 22.7533, "lng": 75.8937},
    "ZONE 08 · MAHALAXMI NAGAR & NIPANIA": {"lat": 22.7628, "lng": 75.9102},
    "ZONE 09 · MALWA MILL & PATNIPURA": {"lat": 22.7358, "lng": 75.8732},
    "ZONE 10 · PALASIA & SAKET NAGAR": {"lat": 22.7248, "lng": 75.8871},
    "ZONE 11 · NAVLAKHA & GEETA BHAWAN": {"lat": 22.7052, "lng": 75.8764},
    "ZONE 12 · RAJWADA & SARAFA": {"lat": 22.7186, "lng": 75.8553},
    "ZONE 13 · BHAWARKUA & KHANDWA ROAD": {"lat": 22.6924, "lng": 75.8676},
    "ZONE 14 · SUDAMA NAGAR & ANNAPURNA": {"lat": 22.6961, "lng": 75.8342},
    "ZONE 15 · DRAVID NAGAR & CHHATRIBAGH": {"lat": 22.7112, "lng": 75.8419},
    "ZONE 16 · AIRPORT ROAD & GANDHI NAGAR": {"lat": 22.7289, "lng": 75.8041},
    "ZONE 17 · SANWER ROAD & BANGANGA": {"lat": 22.7685, "lng": 75.8489},
    "ZONE 18 · MANGLIYA & BYPASS ROAD": {"lat": 22.7891, "lng": 75.9345},
    "ZONE 19 · PALDA & MUSAKHEDI": {"lat": 22.7015, "lng": 75.9012},
    "ZONE 20 · RAU & SILICON CITY": {"lat": 22.6398, "lng": 75.8145},
    "ZONE 21 · RAJENDRA NAGAR & BIJALPUR": {"lat": 22.6712, "lng": 75.8289},
    "ZONE 22 · KANADIA ROAD & BENGALI SQUARE": {"lat": 22.7219, "lng": 75.9184},
}

<<<<<<< HEAD
DEPARTMENT_BY_CATEGORY = {
    "Garbage / sanitation": "Sanitation Department",
    "UNSANITARY CONDITION": "Sanitation Department",
    "Water leakage": "Water Supply & Drainage Department",
    "Water Maintenance": "Water Supply & Drainage Department",
    "Pothole / road damage": "Public Works Department",
    "Street Condition": "Public Works Department",
    "Illegal Parking": "Local Police / Traffic",
    "Blocked Driveway": "Local Police / Traffic",
    "Noise - Residential": "Local Police / Traffic",
    "Noise - Street/Sidewalk": "Local Police / Traffic",
    "Streetlight issue": "Electrical Department",
    "Traffic Signal Condition": "Public Works Department",
    "Damaged Tree": "Parks & Forestry Department",
    "Drainage / sewer": "Water Supply & Drainage Department",
    "Other": "General Administration",
}


def department_for(category: str) -> str:
    return DEPARTMENT_BY_CATEGORY.get(category, "General Administration")

=======
>>>>>>> fea9a6b3999b3a9ca1842637b35ce396b8349d5f

def connect_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    with connect_db() as conn:
<<<<<<< HEAD
        conn.execute(
            """CREATE TABLE IF NOT EXISTS complaints (
                id TEXT PRIMARY KEY,
                payload TEXT NOT NULL,
                created_at INTEGER NOT NULL,
                updated_at INTEGER NOT NULL
            )"""
        )


def row_to_payload(row):
    return json.loads(row["payload"])


@app.after_request
def add_cors_headers(response):
    # Allow frontend served from another local port (e.g. npx serve) to reach Flask API
    response.headers["Access-Control-Allow-Origin"] = "*"
    response.headers["Access-Control-Allow-Headers"] = "Content-Type, Authorization"
    response.headers["Access-Control-Allow-Methods"] = "GET, POST, PATCH, OPTIONS"
    return response


@app.route("/api/<path:_any>", methods=["OPTIONS"])
def api_options(_any):
    return ("", 204)


@app.get("/")
def home():
    return send_from_directory(BASE_DIR, "index.html")


@app.get("/<path:filename>")
def static_files(filename):
    # Do not expose the SQLite database, Python sources, or dot/env files.
    if filename.endswith((".db", ".sqlite3", ".env", ".py")) or filename.startswith("."):
        return jsonify({"error": "Not found"}), 404
    target = BASE_DIR / filename
    if not target.is_file():
        return jsonify({"error": "Not found"}), 404
    return send_from_directory(BASE_DIR, filename)


@app.get("/api/health")
def health():
    return jsonify({"status": "ok", "service": "City 311 API", "database": "SQLite", "gps": True})


@app.get("/api/departments")
def departments():
    return jsonify([
        {"category": "Garbage / sanitation", "department": "Sanitation Department"},
        {"category": "Water leakage", "department": "Water Supply & Drainage Department"},
        {"category": "Pothole / road damage", "department": "Public Works Department"},
        {"category": "Streetlight issue", "department": "Electrical Department"},
        {"category": "Drainage / sewer", "department": "Water Supply & Drainage Department"},
        {"category": "Other", "department": "General Administration"},
    ])


@app.get("/api/gps/zones")
=======
        conn.execute('''CREATE TABLE IF NOT EXISTS complaints (
            id TEXT PRIMARY KEY,
            payload TEXT NOT NULL,
            created_at INTEGER NOT NULL,
            updated_at INTEGER NOT NULL
        )''')


def row_to_payload(row):
    return json.loads(row['payload'])


@app.get('/')
def home():
    return send_from_directory(BASE_DIR, 'index.html')


@app.get('/<path:filename>')
def static_files(filename):
    if filename.endswith(('.db', '.env')) or filename.startswith('.'):
        return jsonify({'error': 'Not found'}), 404
    target = BASE_DIR / filename
    if not target.is_file():
        return jsonify({'error': 'Not found'}), 404
    return send_from_directory(BASE_DIR, filename)


@app.get('/api/health')
def health():
    return jsonify({'status': 'ok', 'service': 'City 311 API', 'database': 'SQLite', 'gps': True})


@app.get('/api/departments')
def departments():
    return jsonify([
        {'category': 'Garbage / sanitation', 'department': 'Sanitation Department'},
        {'category': 'Water leakage', 'department': 'Water Supply & Drainage Department'},
        {'category': 'Pothole / road damage', 'department': 'Public Works Department'},
        {'category': 'Streetlight issue', 'department': 'Electrical Department'},
        {'category': 'Drainage / sewer', 'department': 'Water Supply & Drainage Department'},
        {'category': 'Other', 'department': 'General Administration'}
    ])


@app.get('/api/gps/zones')
>>>>>>> fea9a6b3999b3a9ca1842637b35ce396b8349d5f
def gps_zones():
    return jsonify(INDORE_ZONE_COORDS)


<<<<<<< HEAD
@app.get("/api/gps/reverse")
def reverse_geocode():
    lat = request.args.get("lat", type=float)
    lng = request.args.get("lng", type=float)
    if lat is None or lng is None or not (-90 <= lat <= 90 and -180 <= lng <= 180):
        return jsonify({"error": "Valid lat and lng query parameters are required"}), 400
    url = f"https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat={lat}&lon={lng}"
    req = urllib.request.Request(url, headers={"User-Agent": "City311Project/1.0"})
    try:
        with urllib.request.urlopen(req, timeout=5) as resp:
            data = json.loads(resp.read().decode("utf-8"))
        addr = data.get("address", {})
        area = addr.get("suburb") or addr.get("neighbourhood") or addr.get("road") or addr.get("city", "City Area")
        return jsonify({
            "lat": lat,
            "lng": lng,
            "area": area,
            "displayName": data.get("display_name", f"{lat:.5f}, {lng:.5f}"),
            "mapUrl": f"https://www.google.com/maps?q={lat},{lng}",
        })
    except Exception:
        return jsonify({
            "lat": lat,
            "lng": lng,
            "area": "GPS Pin",
            "displayName": f"{lat:.5f}, {lng:.5f}",
            "mapUrl": f"https://www.google.com/maps?q={lat},{lng}",
        })


@app.get("/api/complaints")
def list_complaints():
    email_filter = (request.args.get("email") or "").strip().lower()
    with connect_db() as conn:
        rows = conn.execute("SELECT payload FROM complaints ORDER BY created_at DESC").fetchall()
    items = [json.loads(row["payload"]) for row in rows]
    if email_filter:
        items = [x for x in items if str(x.get("email", "")).strip().lower() == email_filter]
    return jsonify(items)


@app.post("/api/complaints")
def create_complaint():
    item = request.get_json(silent=True)
    if not isinstance(item, dict):
        return jsonify({"error": "Expected a JSON complaint object"}), 400

    # Accept both frontend schema (fullName, location, coords) and person3 schema (reporter, area, gps)
    complaint_id = str(item.get("id") or f"C311-{uuid.uuid4().hex[:6].upper()}").strip().upper()
    reporter = str(item.get("reporter") or item.get("fullName") or item.get("citizenName") or "").strip()
    email = str(item.get("email") or "").strip()
    category = str(item.get("category") or "").strip()
    department = str(item.get("department") or department_for(category)).strip()
    area = str(item.get("area") or item.get("location") or "").strip()
    description = str(item.get("description") or "").strip()

    missing = []
    if not reporter:
        missing.append("reporter")
    if not email:
        missing.append("email")
    if not category:
        missing.append("category")
    if not area:
        missing.append("area")
    if not description:
        missing.append("description")
    if missing:
        return jsonify({"error": "Missing required fields", "fields": missing}), 400

    photo = item.get("photo") or item.get("photoUrl") or ""
    if photo and not str(photo).startswith("data:image/"):
        return jsonify({"error": "Photo must be an image data URL"}), 400

    # Normalize GPS coordinates from either `gps` or `coords`
    raw_gps = item.get("gps") or item.get("coords")
    gps_data = None
    if isinstance(raw_gps, dict) and "lat" in raw_gps and "lng" in raw_gps:
        try:
            lat, lng = float(raw_gps["lat"]), float(raw_gps["lng"])
            gps_data = {
                "lat": round(lat, 6),
                "lng": round(lng, 6),
                "mapUrl": f"https://www.google.com/maps?q={lat},{lng}",
            }
            if "accuracy" in raw_gps:
                gps_data["accuracy"] = raw_gps["accuracy"]
        except (TypeError, ValueError):
            return jsonify({"error": "Invalid GPS coordinates"}), 400

    now = int(time.time() * 1000)
    normalized = {
        "id": complaint_id,
        "reporter": reporter,
        "citizenName": reporter,
        "email": email,
        "category": category,
        "department": department,
        "agency": department,
        "area": area,
        "location": area,
        "borough": str(item.get("borough") or area).upper(),
        "description": description,
        "gps": gps_data,
        "coords": gps_data,
        "photo": photo,
        "photoUrl": photo,
        "createdAt": item.get("createdAt") or now,
        "updatedAt": now,
        "status": item.get("status") or "Pending",
        "verificationStatus": item.get("verificationStatus") or "Verified",
        "backendFlagNote": item.get("backendFlagNote") or "Stored in local SQLite database via Flask API.",
        "assignedOfficer": item.get("assignedOfficer") or "",
        "officerStatus": item.get("officerStatus") or "Assigned",
        "adminNote": item.get("adminNote") or "",
        "flags": item.get("flags") or [],
        "duplicateIds": item.get("duplicateIds") or [],
        "timeline": item.get("timeline") or [
            {"step": "Pending", "date": time.strftime("%b %d, %Y · %I:%M %p"), "note": "Submitted and stored in SQLite via Flask API."}
        ],
    }

    try:
        with connect_db() as conn:
            conn.execute(
                "INSERT INTO complaints (id, payload, created_at, updated_at) VALUES (?, ?, ?, ?)",
                (normalized["id"], json.dumps(normalized), normalized["createdAt"], now),
            )
    except sqlite3.IntegrityError:
        return jsonify({"error": "Complaint reference already exists"}), 409
    return jsonify(normalized), 201


@app.get("/api/complaints/<complaint_id>")
def get_complaint(complaint_id):
    with connect_db() as conn:
        row = conn.execute("SELECT payload FROM complaints WHERE id = ?", (complaint_id.upper(),)).fetchone()
    if not row:
        return jsonify({"error": "Complaint not found"}), 404
    return jsonify(row_to_payload(row))


@app.patch("/api/complaints/<complaint_id>")
def update_complaint(complaint_id):
    changes = request.get_json(silent=True)
    if not isinstance(changes, dict):
        return jsonify({"error": "Expected JSON update"}), 400
    allowed = {
        "status",
        "adminNote",
        "department",
        "verificationStatus",
        "backendFlagNote",
        "assignedOfficer",
        "officerStatus",
        "timeline",
        "fieldNotes",
    }
    if not changes or set(changes) - allowed:
        return jsonify({"error": "Unsupported update field(s)"}), 400
    with connect_db() as conn:
        row = conn.execute("SELECT payload FROM complaints WHERE id = ?", (complaint_id.upper(),)).fetchone()
        if not row:
            return jsonify({"error": "Complaint not found"}), 404
        item = json.loads(row["payload"])
        item.update(changes)
        item["updatedAt"] = int(time.time() * 1000)
        conn.execute(
            "UPDATE complaints SET payload = ?, updated_at = ? WHERE id = ?",
            (json.dumps(item), item["updatedAt"], complaint_id.upper()),
        )
    return jsonify(item)


@app.get("/api/stats")
def stats():
    with connect_db() as conn:
        rows = conn.execute("SELECT payload FROM complaints").fetchall()
    items = [json.loads(row["payload"]) for row in rows]
    return jsonify({
        "total": len(items),
        "pending": sum(x.get("status") in ("Pending", "Pending review") for x in items),
        "active": sum(x.get("status") in ("Approved", "In Progress", "Resolved", "Accepted") for x in items),
        "rejected": sum(x.get("status") == "Rejected" for x in items),
=======
@app.get('/api/gps/reverse')
def reverse_geocode():
    lat = request.args.get('lat', type=float)
    lng = request.args.get('lng', type=float)
    if lat is None or lng is None or not (-90 <= lat <= 90 and -180 <= lng <= 180):
        return jsonify({'error': 'Valid lat and lng query parameters are required'}), 400
    url = f"https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat={lat}&lon={lng}"
    req = urllib.request.Request(url, headers={'User-Agent': 'IndoreCity311StudentProject/1.0'})
    try:
        with urllib.request.urlopen(req, timeout=5) as resp:
            data = json.loads(resp.read().decode('utf-8'))
        addr = data.get('address', {})
        area = addr.get('suburb') or addr.get('neighbourhood') or addr.get('road') or addr.get('city', 'Indore')
        return jsonify({
            'lat': lat,
            'lng': lng,
            'area': area,
            'displayName': data.get('display_name', f"{lat:.5f}, {lng:.5f}"),
            'mapUrl': f"https://www.google.com/maps?q={lat},{lng}"
        })
    except Exception:
        return jsonify({
            'lat': lat,
            'lng': lng,
            'area': 'Indore GPS Pin',
            'displayName': f"{lat:.5f}, {lng:.5f}",
            'mapUrl': f"https://www.google.com/maps?q={lat},{lng}"
        })


@app.get('/api/complaints')
def list_complaints():
    with connect_db() as conn:
        rows = conn.execute('SELECT payload FROM complaints ORDER BY created_at DESC').fetchall()
    return jsonify([json.loads(row['payload']) for row in rows])


@app.post('/api/complaints')
def create_complaint():
    item = request.get_json(silent=True)
    if not isinstance(item, dict):
        return jsonify({'error': 'Expected a JSON complaint object'}), 400
    required = ['id', 'reporter', 'email', 'category', 'department', 'area', 'description']
    missing = [key for key in required if not str(item.get(key, '')).strip()]
    if missing:
        return jsonify({'error': 'Missing required fields', 'fields': missing}), 400
    if item.get('photo') and not str(item['photo']).startswith('data:image/'):
        return jsonify({'error': 'Photo must be an image data URL'}), 400

    # Optional GPS coordinates validation
    gps = item.get('gps')
    if isinstance(gps, dict) and 'lat' in gps and 'lng' in gps:
        try:
            lat, lng = float(gps['lat']), float(gps['lng'])
            item['gps'] = {
                'lat': round(lat, 6),
                'lng': round(lng, 6),
                'mapUrl': f"https://www.google.com/maps?q={lat},{lng}"
            }
        except (TypeError, ValueError):
            return jsonify({'error': 'Invalid GPS coordinates'}), 400

    now = int(time.time() * 1000)
    item.setdefault('createdAt', now)
    item['updatedAt'] = now
    item.setdefault('status', 'Pending review')
    item.setdefault('flags', [])
    item.setdefault('duplicateIds', [])
    try:
        with connect_db() as conn:
            conn.execute('INSERT INTO complaints (id, payload, created_at, updated_at) VALUES (?, ?, ?, ?)',
                         (item['id'], json.dumps(item), item['createdAt'], now))
    except sqlite3.IntegrityError:
        return jsonify({'error': 'Complaint reference already exists'}), 409
    return jsonify(item), 201


@app.get('/api/complaints/<complaint_id>')
def get_complaint(complaint_id):
    with connect_db() as conn:
        row = conn.execute('SELECT payload FROM complaints WHERE id = ?', (complaint_id.upper(),)).fetchone()
    if not row:
        return jsonify({'error': 'Complaint not found'}), 404
    return jsonify(row_to_payload(row))


@app.patch('/api/complaints/<complaint_id>')
def update_complaint(complaint_id):
    changes = request.get_json(silent=True)
    if not isinstance(changes, dict):
        return jsonify({'error': 'Expected JSON update'}), 400
    allowed = {'status', 'adminNote', 'department'}
    if not changes or set(changes) - allowed:
        return jsonify({'error': 'Only status, adminNote and department can be updated'}), 400
    with connect_db() as conn:
        row = conn.execute('SELECT payload FROM complaints WHERE id = ?', (complaint_id.upper(),)).fetchone()
        if not row:
            return jsonify({'error': 'Complaint not found'}), 404
        item = json.loads(row['payload'])
        item.update(changes)
        item['updatedAt'] = int(time.time() * 1000)
        conn.execute('UPDATE complaints SET payload = ?, updated_at = ? WHERE id = ?',
                     (json.dumps(item), item['updatedAt'], complaint_id.upper()))
    return jsonify(item)


@app.get('/api/stats')
def stats():
    with connect_db() as conn:
        rows = conn.execute('SELECT payload FROM complaints').fetchall()
    items = [json.loads(row['payload']) for row in rows]
    return jsonify({
        'total': len(items),
        'pending': sum(x.get('status') == 'Pending review' for x in items),
        'active': sum(x.get('status') in ('Approved', 'In Progress', 'Resolved') for x in items),
        'rejected': sum(x.get('status') == 'Rejected' for x in items)
>>>>>>> fea9a6b3999b3a9ca1842637b35ce396b8349d5f
    })


init_db()

<<<<<<< HEAD
if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=True)
=======
if __name__ == '__main__':
    app.run(host='127.0.0.1', port=5000, debug=True)
>>>>>>> fea9a6b3999b3a9ca1842637b35ce396b8349d5f
