from flask import Flask, request, jsonify, send_from_directory
import sqlite3
import os

app = Flask(__name__)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DB_NAME = os.path.join(BASE_DIR, "fitness.db")


# Database connection
def get_db():
    conn = sqlite3.connect(DB_NAME)
    conn.row_factory = sqlite3.Row
    return conn


# Create database tables
def initialize_database():
    conn = get_db()
    cursor = conn.cursor()

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS members (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            phone TEXT NOT NULL,
            email TEXT NOT NULL,
            status TEXT DEFAULT 'Active'
        )
    """)

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS attendance (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            member TEXT NOT NULL,
            date TEXT NOT NULL
        )
    """)

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS payments (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            member TEXT NOT NULL,
            amount REAL NOT NULL,
            date TEXT NOT NULL
        )
    """)

    # Add demo members only when the database is empty
    count = cursor.execute(
        "SELECT COUNT(*) FROM members"
    ).fetchone()[0]

    if count == 0:
        cursor.executemany("""
            INSERT INTO members (name, phone, email, status)
            VALUES (?, ?, ?, ?)
        """, [
            ("Rahul Sharma", "9876543210", "rahul@gmail.com", "Active"),
            ("Priya Patil", "9876543211", "priya@gmail.com", "Active")
        ])

    conn.commit()
    conn.close()


# Home page
@app.route("/")
def home():
    return send_from_directory(BASE_DIR, "index.html")


# Serve existing frontend files
@app.route("/<path:filename>")
def frontend_files(filename):
    if filename in ["style.css", "script.js"]:
        return send_from_directory(BASE_DIR, filename)
    return "File not found", 404


# Get and add members
@app.route("/api/members", methods=["GET", "POST"])
def members():

    conn = get_db()
    cursor = conn.cursor()

    if request.method == "POST":
        data = request.get_json() or {}

        name = data.get("name", "").strip()
        phone = data.get("phone", "").strip()
        email = data.get("email", "").strip()

        if not name or not phone or not email:
            conn.close()
            return jsonify({"error": "All member details are required"}), 400

        cursor.execute("""
            INSERT INTO members (name, phone, email)
            VALUES (?, ?, ?)
        """, (name, phone, email))

        conn.commit()
        conn.close()

        return jsonify({"message": "Member added successfully"}), 201

    records = cursor.execute(
        "SELECT * FROM members ORDER BY id DESC"
    ).fetchall()

    conn.close()

    return jsonify([dict(row) for row in records])


# Get and mark attendance
@app.route("/api/attendance", methods=["GET", "POST"])
def attendance():

    conn = get_db()
    cursor = conn.cursor()

    if request.method == "POST":
        data = request.get_json() or {}
        member = data.get("member", "").strip()

        if not member:
            conn.close()
            return jsonify({"error": "Member name is required"}), 400

        exists = cursor.execute(
            "SELECT id FROM members WHERE LOWER(name) = LOWER(?)",
            (member,)
        ).fetchone()

        if not exists:
            conn.close()
            return jsonify({"error": "Member not found"}), 404

        from datetime import date
        today = date.today().strftime("%d/%m/%Y")

        cursor.execute("""
            INSERT INTO attendance (member, date)
            VALUES (?, ?)
        """, (member, today))

        conn.commit()
        conn.close()

        return jsonify({"message": "Attendance marked successfully"}), 201

    records = cursor.execute(
        "SELECT * FROM attendance ORDER BY id DESC"
    ).fetchall()

    conn.close()

    return jsonify([dict(row) for row in records])


# Get and add payments
@app.route("/api/payments", methods=["GET", "POST"])
def payments():

    conn = get_db()
    cursor = conn.cursor()

    if request.method == "POST":
        data = request.get_json() or {}

        member = data.get("member", "").strip()

        try:
            amount = float(data.get("amount", 0))
        except (ValueError, TypeError):
            amount = 0

        if not member or amount <= 0:
            conn.close()
            return jsonify({"error": "Enter a valid member and amount"}), 400

        from datetime import date
        today = date.today().strftime("%d/%m/%Y")

        cursor.execute("""
            INSERT INTO payments (member, amount, date)
            VALUES (?, ?, ?)
        """, (member, amount, today))

        conn.commit()
        conn.close()

        return jsonify({"message": "Payment added successfully"}), 201

    records = cursor.execute(
        "SELECT * FROM payments ORDER BY id DESC"
    ).fetchall()

    conn.close()

    return jsonify([dict(row) for row in records])


# Dashboard statistics
@app.route("/api/dashboard", methods=["GET"])
def dashboard():

    conn = get_db()
    cursor = conn.cursor()

    total = cursor.execute(
        "SELECT COUNT(*) FROM members"
    ).fetchone()[0]

    active = cursor.execute(
        "SELECT COUNT(*) FROM members WHERE status = 'Active'"
    ).fetchone()[0]

    expired = cursor.execute(
        "SELECT COUNT(*) FROM members WHERE status = 'Expired'"
    ).fetchone()[0]

    from datetime import date
    today = date.today().strftime("%d/%m/%Y")

    attendance_today = cursor.execute(
        "SELECT COUNT(*) FROM attendance WHERE date = ?",
        (today,)
    ).fetchone()[0]

    conn.close()

    return jsonify({
        "totalMembers": total,
        "activeMemberships": active,
        "expiredMemberships": expired,
        "todayAttendance": attendance_today
    })


# Start application
if __name__ == "__main__":
    initialize_database()
    print("FitnessHub Backend Started Successfully!")
   app.run(
    host="0.0.0.0",
    port=int(os.environ.get("PORT", 5000)),
    debug=False
)