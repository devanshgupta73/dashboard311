from flask import Flask, jsonify, request, send_from_directory
from pathlib import Path
import json, sqlite3, time

BASE_DIR = Path(__file__).resolve().parent
DB_PATH = BASE_DIR / 'city311.db'
app = Flask(__name__)
app.config['MAX_CONTENT_LENGTH'] = 8 * 1024 * 1024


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
    # Do not expose the SQLite database or environment/config files.
    if filename.endswith(('.db', '.env')) or filename.startswith('.'):
        return jsonify({'error': 'Not found'}), 404
    target = BASE_DIR / filename
    if not target.is_file():
        return jsonify({'error': 'Not found'}), 404
    return send_from_directory(BASE_DIR, filename)


@app.get('/api/health')
def health():
    return jsonify({'status': 'ok', 'service': 'City 311 API', 'database': 'SQLite'})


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
