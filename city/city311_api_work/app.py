from flask import Flask, jsonify, request, send_from_directory
from pathlib import Path
import json
import os
import shutil
import sqlite3
import tempfile
import time

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
BUNDLED_DB_PATH = os.path.join(BASE_DIR, 'city311.db')
TMP_DB_PATH = os.path.join(tempfile.gettempdir(), 'city311_api_work.db')
CREATE_TABLE_SQL = '''CREATE TABLE IF NOT EXISTS complaints (
    id TEXT PRIMARY KEY,
    payload TEXT NOT NULL,
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL
)'''


def resolve_db_path():
    # Vercel's deployment bundle (/var/task) is read-only; only /tmp is writable.
    on_serverless = bool(os.environ.get('VERCEL') or os.environ.get('AWS_LAMBDA_FUNCTION_NAME'))
    if not on_serverless and os.access(BASE_DIR, os.W_OK):
        return BUNDLED_DB_PATH
    if os.path.isfile(BUNDLED_DB_PATH) and not os.path.exists(TMP_DB_PATH):
        try:
            shutil.copy2(BUNDLED_DB_PATH, TMP_DB_PATH)
        except OSError:
            pass
    return TMP_DB_PATH


DB_PATH = resolve_db_path()
app = Flask(__name__)
app.config['MAX_CONTENT_LENGTH'] = 8 * 1024 * 1024


def connect_db():
    global DB_PATH
    try:
        conn = sqlite3.connect(DB_PATH)
        conn.execute(CREATE_TABLE_SQL)
    except sqlite3.OperationalError:
        DB_PATH = TMP_DB_PATH
        if os.path.isfile(BUNDLED_DB_PATH) and not os.path.exists(TMP_DB_PATH):
            try:
                shutil.copy2(BUNDLED_DB_PATH, TMP_DB_PATH)
            except OSError:
                pass
        conn = sqlite3.connect(DB_PATH)
        conn.execute(CREATE_TABLE_SQL)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    try:
        with connect_db() as conn:
            conn.execute(CREATE_TABLE_SQL)
    except sqlite3.OperationalError:
        pass


def row_to_payload(row):
    return json.loads(row['payload'])


@app.get('/')
def home():
    return send_from_directory(BASE_DIR, 'index.html')


@app.get('/<path:filename>')
def static_files(filename):
    # Do not expose the SQLite database or environment/config files.
    parts = Path(filename).parts
    if filename.endswith(('.db', '.sqlite3', '.env', '.py')) or any(part.startswith('.') for part in parts):
        return jsonify({'error': 'Not found'}), 404
    base_real = os.path.realpath(BASE_DIR)
    target = os.path.realpath(os.path.join(base_real, filename))
    if not (target == base_real or target.startswith(base_real + os.sep)) or not os.path.isfile(target):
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
