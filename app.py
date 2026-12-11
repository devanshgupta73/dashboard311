from flask import Flask, jsonify, request, send_from_directory
from pathlib import Path
import json, sqlite3, time, urllib.request, urllib.parse

BASE_DIR = Path(__file__).resolve().parent
DB_PATH = BASE_DIR / 'city311.db'
app = Flask(__name__)
app.config['MAX_CONTENT_LENGTH'] = 8 * 1024 * 1024

# Indore ke 22 zones ke approximate GPS coordinates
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


def connect_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    with connect_db() as conn:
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
def gps_zones():
    return jsonify(INDORE_ZONE_COORDS)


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
    })


init_db()

if __name__ == '__main__':
    app.run(host='127.0.0.1', port=5000, debug=True)