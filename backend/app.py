from flask import Flask, request, jsonify
from flask_cors import CORS
try:
    import pymysql
    pymysql.install_as_MySQLdb()
except ImportError:
    pass
from flask_mysqldb import MySQL
from flask_jwt_extended import JWTManager, create_access_token, jwt_required, get_jwt_identity
from flask_mail import Mail, Message
from passlib.hash import pbkdf2_sha256
import datetime
import random
import string
import os
import pickle
import numpy as np
import threading
import pandas as pd
from sklearn.linear_model import LinearRegression
from google import genai
from google.genai import types
from dotenv import load_dotenv
load_dotenv()

app = Flask(__name__)
CORS(app)

# Configurations
app.config['MYSQL_HOST'] = os.getenv('MYSQL_HOST', 'localhost')
app.config['MYSQL_USER'] = os.getenv('MYSQL_USER', 'root')
app.config['MYSQL_PASSWORD'] = os.getenv('MYSQL_PASSWORD', '')
app.config['MYSQL_DB'] = os.getenv('MYSQL_DB', 'smart_library')
app.config['MYSQL_PORT'] = int(os.getenv('MYSQL_PORT', 3306))
app.config['JWT_SECRET_KEY'] = os.getenv('JWT_SECRET_KEY', 'super-secret-key')
app.config['MAIL_SERVER'] = os.getenv('MAIL_SERVER', 'smtp.gmail.com')
app.config['MAIL_PORT'] = int(os.getenv('MAIL_PORT', 587))
app.config['MAIL_USE_TLS'] = os.getenv('MAIL_USE_TLS', 'True').lower() in ['true', '1', 'yes']
app.config['MAIL_USERNAME'] = os.getenv("EMAIL_USER")
app.config['MAIL_PASSWORD'] = os.getenv("EMAIL_PASS")
app.config['MAIL_DEFAULT_SENDER'] = os.getenv("MAIL_DEFAULT_SENDER", os.getenv("EMAIL_USER"))

# SSL configuration for Cloud MySQL (e.g., Aiven)
if os.getenv('MYSQL_SSL', '').lower() in ['required', 'true', '1']:
    app.config['MYSQL_CUSTOM_OPTIONS'] = {'ssl': {'check_hostname': False}}

mysql = MySQL(app)
jwt = JWTManager(app)
mail = Mail(app)

# Global state for last notification run
last_notification_time = "Never"

# AI Chatbot Config
genai_client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))

# Load ML Models
try:
    with open('demand_model.pkl', 'rb') as f:
        demand_model = pickle.load(f)
    with open('late_return_model.pkl', 'rb') as f:
        late_return_model = pickle.load(f)
except:
    demand_model = None
    late_return_model = None

# --- AUTH ROUTES ---

@app.route('/api/register', methods=['POST'])
def register():
    data = request.json
    name = data.get('name')
    email = data.get('email').strip() if data.get('email') else None
    password = pbkdf2_sha256.hash(data.get('password'))
    
    cur = mysql.connection.cursor()
    try:
        cur.execute("INSERT INTO users (name, email, password) VALUES (%s, %s, %s)", (name, email, password))
        mysql.connection.commit()
        return jsonify({"message": "User registered successfully"}), 201
    except Exception as e:
        return jsonify({"error": str(e)}), 400
    finally:
        cur.close()

@app.route('/api/login', methods=['POST'])
def login():
    data = request.json
    email = data.get('email').strip() if data.get('email') else None
    password = data.get('password')
    
    cur = mysql.connection.cursor()
    cur.execute("SELECT id, name, password, role, status, profile_image FROM users WHERE email = %s", (email,))
    user = cur.fetchone()
    cur.close()
    
    if user and pbkdf2_sha256.verify(password, user[2]):
        if user[4] == 'inactive':
            return jsonify({"error": "Account is inactive. Contact admin."}), 403
        access_token = create_access_token(identity=f"{user[0]}:{user[3]}")
        return jsonify({
            "token": access_token,
            "role": user[3],
            "name": user[1],
            "id": user[0],
            "profile_image": user[5]
        }), 200
    return jsonify({"error": "Invalid credentials"}), 401

@app.route('/api/profile', methods=['GET', 'PUT'])
@jwt_required()
def profile():
    identity_str = get_jwt_identity()
    user_id = identity_str.split(':')[0]
    cur = mysql.connection.cursor()
    
    if request.method == 'GET':
        cur.execute("SELECT id, name, email, role, created_at, profile_image FROM users WHERE id = %s", (user_id,))
        user = cur.fetchone()
        cur.close()
        return jsonify({"id":user[0], "name":user[1], "email":user[2], "role":user[3], "created_at":user[4], "profile_image":user[5]})
    
    elif request.method == 'PUT':
        data = request.json
        name = data.get('name')
        email = data.get('email')
        profile_image = data.get('profile_image')
        cur.execute("UPDATE users SET name=%s, email=%s, profile_image=%s WHERE id=%s", (name, email, profile_image, user_id))
        mysql.connection.commit()
        cur.close()
        return jsonify({"message": "Profile updated successfully"})

@app.route('/api/change-password', methods=['POST'])
@jwt_required()
def change_password():
    identity_str = get_jwt_identity()
    user_id = identity_str.split(':')[0]
    data = request.json
    old_password = data.get('old_password')
    new_password = pbkdf2_sha256.hash(data.get('new_password'))
    
    cur = mysql.connection.cursor()
    cur.execute("SELECT password FROM users WHERE id = %s", (user_id,))
    stored_password = cur.fetchone()[0]
    
    if pbkdf2_sha256.verify(old_password, stored_password):
        cur.execute("UPDATE users SET password=%s WHERE id=%s", (new_password, user_id))
        mysql.connection.commit()
        cur.close()
        return jsonify({"message": "Password changed successfully"})
    else:
        cur.close()
        return jsonify({"error": "Incorrect old password"}), 400

# In-memory storage for OTPs
otp_store = {}

@app.route('/api/forgot-password', methods=['POST'])
def forgot_password():
    email = request.json.get('email')
    otp = ''.join(random.choices(string.digits, k=6))
    otp_store[email] = otp # Store for verification
    
    msg = Message("Password Reset OTP", sender=app.config['MAIL_USERNAME'], recipients=[email])
    msg.body = f"Your OTP for password reset is: {otp}"
    try:
        mail.send(msg)
        return jsonify({"message": "OTP sent to email"}), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/reset-password', methods=['POST'])
def reset_password():
    data = request.json
    email = data.get('email')
    otp = data.get('otp')
    new_password = pbkdf2_sha256.hash(data.get('new_password'))
    
    if email in otp_store and otp_store[email] == otp:
        cur = mysql.connection.cursor()
        cur.execute("UPDATE users SET password=%s WHERE email=%s", (new_password, email))
        mysql.connection.commit()
        cur.close()
        del otp_store[email] # Clear OTP after use
        return jsonify({"message": "Password reset successfully"})
    else:
        return jsonify({"error": "Invalid or expired OTP"}), 400

# --- ADMIN ROUTES ---

@app.route('/api/admin/stats', methods=['GET'])
def get_admin_stats():
    print(f"Headers: {request.headers}")
    from flask_jwt_extended import verify_jwt_in_request
    try:
        verify_jwt_in_request()
    except Exception as e:
        print(f"JWT Verification failed: {e}")
        return jsonify({"error": str(e)}), 422
        
    identity_str = get_jwt_identity()
    user_id, role = identity_str.split(':')
    if role != 'admin': return jsonify({"error": "Unauthorized"}), 403
    
    cur = mysql.connection.cursor()
    cur.execute("SELECT COUNT(*) FROM books")
    total_books = cur.fetchone()[0]
    cur.execute("SELECT COUNT(*) FROM users")
    total_users = cur.fetchone()[0]
    cur.execute("SELECT COUNT(*) FROM issued_books WHERE status='issued'")
    total_issued = cur.fetchone()[0]
    cur.execute("SELECT COUNT(*) FROM issued_books WHERE status='overdue'")
    total_overdue = cur.fetchone()[0]
    cur.execute("SELECT SUM(amount) FROM fines WHERE status='paid'")
    total_revenue = cur.fetchone()[0] or 0
    
    # New Analytics
    # 1. Avg Reading Duration
    cur.execute("SELECT AVG(DATEDIFF(return_date, issue_date)) FROM issued_books WHERE status='returned'")
    avg_duration = cur.fetchone()[0] or 0
    
    # 2. Daily Activity (Last 30 days)
    cur.execute("""
        SELECT issue_date, COUNT(*) as count 
        FROM issued_books 
        WHERE issue_date >= DATE_SUB(CURDATE(), INTERVAL 30 DAY) 
        GROUP BY issue_date 
        ORDER BY issue_date ASC
    """)
    issues_daily = {str(d): c for d, c in cur.fetchall()}
    
    cur.execute("""
        SELECT return_date, COUNT(*) as count 
        FROM issued_books 
        WHERE return_date >= DATE_SUB(CURDATE(), INTERVAL 30 DAY) AND status='returned'
        GROUP BY return_date 
        ORDER BY return_date ASC
    """)
    returns_daily = {str(d): c for d, c in cur.fetchall()}
    
    # 3. Monthly Duration Trend
    cur.execute("""
        SELECT DATE_FORMAT(return_date, '%Y-%m') as month, AVG(DATEDIFF(return_date, issue_date)) 
        FROM issued_books 
        WHERE status='returned' 
        GROUP BY month 
        ORDER BY month ASC
    """)
    duration_trend = [{"month": m, "avg_days": float(d)} for m, d in cur.fetchall()]

    # 4. User Retention (New vs Returning Borrowers)
    cur.execute("""
        SELECT DATE_FORMAT(ib.issue_date, '%Y-%m') as month,
        SUM(CASE WHEN ib.issue_date <= DATE_ADD(u.created_at, INTERVAL 30 DAY) THEN 1 ELSE 0 END) as new_user_issues,
        SUM(CASE WHEN ib.issue_date > DATE_ADD(u.created_at, INTERVAL 30 DAY) THEN 1 ELSE 0 END) as returning_user_issues
        FROM issued_books ib
        JOIN users u ON ib.user_id = u.id
        WHERE ib.issue_date >= DATE_SUB(CURDATE(), INTERVAL 12 MONTH)
        GROUP BY month
        ORDER BY month ASC
    """)
    retention_trend = [{"month": m, "new": int(n), "returning": int(r)} for m, n, r in cur.fetchall()]

    cur.close()
    
    # Format Daily Activity for Chart
    daily_chart_data = []
    for i in range(30, -1, -1):
        d = (datetime.date.today() - datetime.timedelta(days=i)).isoformat()
        daily_chart_data.append({
            "date": d,
            "issued": issues_daily.get(d, 0),
            "returned": returns_daily.get(d, 0)
        })
    
    return jsonify({
        "total_books": total_books,
        "total_users": total_users,
        "total_issued": total_issued,
        "total_overdue": total_overdue,
        "total_revenue": float(total_revenue),
        "avg_duration": float(avg_duration),
        "daily_activity": daily_chart_data,
        "duration_trend": duration_trend,
        "retention_trend": retention_trend
    })

@app.route('/api/admin/books', methods=['GET', 'POST', 'PUT', 'DELETE'])
@jwt_required()
def admin_books():
    identity_str = get_jwt_identity()
    user_id, role = identity_str.split(':')
    if role != 'admin': return jsonify({"error": "Unauthorized"}), 403
    cur = mysql.connection.cursor()
    
    if request.method == 'GET':
        cur.execute("SELECT * FROM books")
        books = cur.fetchall()
        result = [{"id":b[0],"title":b[1],"author":b[2],"category":b[3],"cover_image":b[4],"quantity":b[5],"available_quantity":b[6]} for b in books]
        return jsonify(result)
    
    elif request.method == 'POST':
        data = request.json
        cur.execute("INSERT INTO books (title, author, category, cover_image, quantity, available_quantity) VALUES (%s,%s,%s,%s,%s,%s)",
                    (data['title'], data['author'], data['category'], data['cover_image'], data['quantity'], data['quantity']))
        mysql.connection.commit()
        return jsonify({"message": "Book added"})
    elif request.method == 'PUT':
        data = request.json
        cur.execute("UPDATE books SET title=%s, author=%s, category=%s, cover_image=%s, quantity=%s, available_quantity=%s WHERE id=%s",
                    (data['title'], data['author'], data['category'], data['cover_image'], data['quantity'], data['quantity'], data['id']))
        mysql.connection.commit()
        return jsonify({"message": "Book updated"})
    
    elif request.method == 'DELETE':
        book_id = request.args.get('id')
        cur.execute("DELETE FROM books WHERE id=%s", (book_id,))
        mysql.connection.commit()
        return jsonify({"message": "Book deleted"})

@app.route('/api/admin/users', methods=['GET', 'PUT'])
@jwt_required()
def admin_users():
    identity_str = get_jwt_identity()
    user_id, role = identity_str.split(':')
    if role != 'admin': return jsonify({"error": "Unauthorized"}), 403
    cur = mysql.connection.cursor()
    if request.method == 'GET':
        cur.execute("SELECT id, name, email, role, status, created_at FROM users")
        users = cur.fetchall()
        return jsonify([{"id":u[0],"name":u[1],"email":u[2],"role":u[3],"status":u[4],"created_at":u[5]} for u in users])
    elif request.method == 'PUT':
        data = request.json
        u_id = data.get('id')
        status = data.get('status')
        cur.execute("UPDATE users SET status=%s WHERE id=%s", (status, u_id))
        mysql.connection.commit()
        cur.close()
        return jsonify({"message": f"User status updated to {status}"})


@app.route('/api/admin/issue-manual', methods=['POST'])
@jwt_required()
def admin_issue_manual():
    identity_str = get_jwt_identity()
    user_id, role = identity_str.split(':')
    if role != 'admin': return jsonify({"error": "Unauthorized"}), 403
    
    data = request.json # {user_id, book_id}
    cur = mysql.connection.cursor()
    due_date = datetime.date.today() + datetime.timedelta(days=14)
    
    cur.execute("INSERT INTO issued_books (book_id, user_id, issue_date, due_date) VALUES (%s, %s, %s, %s)",
                (data['book_id'], data['user_id'], datetime.date.today(), due_date))
    cur.execute("UPDATE books SET available_quantity = available_quantity - 1 WHERE id=%s", (data['book_id'],))
    
    mysql.connection.commit()
    return jsonify({"message": "Book issued manually"})

@app.route('/api/admin/requests', methods=['GET', 'POST'])
@jwt_required()
def admin_requests():
    identity_str = get_jwt_identity()
    user_id, role = identity_str.split(':')
    if role != 'admin': return jsonify({"error": "Unauthorized"}), 403
    
    cur = mysql.connection.cursor()
    if request.method == 'GET':
        cur.execute("""
            SELECT r.id, u.name, b.title, r.book_id, r.user_id, b.available_quantity, b.quantity, r.request_date, r.status 
            FROM requests r 
            JOIN users u ON r.user_id = u.id 
            JOIN books b ON r.book_id = b.id 
            ORDER BY r.request_date DESC
        """)
        reqs = cur.fetchall()
        cur.close()
        return jsonify([{
            "id": r[0], "username": r[1], "book_title": r[2], "book_id": r[3], 
            "user_id": r[4], "available": r[5], "total": r[6], "date": r[7].strftime("%Y-%m-%d"), "status": r[8]
        } for r in reqs])
    
    elif request.method == 'POST':
        data = request.json # {request_id, action, book_id, user_id}
        req_id = data.get('request_id')
        action = data.get('action') # 'approve' or 'reject'
        
        if action == 'approve':
            # Check stock
            cur.execute("SELECT available_quantity FROM books WHERE id=%s", (data['book_id'],))
            stock = cur.fetchone()[0]
            if stock <= 0: return jsonify({"error": "No stock available"}), 400
            
            # Issue book
            due_date = datetime.date.today() + datetime.timedelta(days=14)
            cur.execute("INSERT INTO issued_books (book_id, user_id, issue_date, due_date) VALUES (%s, %s, %s, %s)",
                        (data['book_id'], data['user_id'], datetime.date.today(), due_date))
            cur.execute("UPDATE books SET available_quantity = available_quantity - 1 WHERE id=%s", (data['book_id'],))
            cur.execute("UPDATE requests SET status='approved' WHERE id=%s", (req_id,))
        else:
            cur.execute("UPDATE requests SET status='rejected' WHERE id=%s", (req_id,))
            
        mysql.connection.commit()
        cur.close()
        return jsonify({"message": f"Request {action}ed"})


# --- USER ROUTES ---

@app.route('/api/user/books', methods=['GET'])
@jwt_required()
def user_books():
    cur = mysql.connection.cursor()
    cur.execute("SELECT * FROM books")
    books = cur.fetchall()
    return jsonify([{"id":b[0],"title":b[1],"author":b[2],"category":b[3],"cover_image":b[4],"quantity":b[5],"available_quantity":b[6]} for b in books])

@app.route('/api/user/wishlist', methods=['GET', 'POST', 'DELETE'])
@jwt_required()
def user_wishlist():
    identity_str = get_jwt_identity()
    user_id = identity_str.split(':')[0]
    cur = mysql.connection.cursor()
    
    if request.method == 'GET':
        cur.execute("""
            SELECT b.id, b.title, b.author, b.cover_image, b.available_quantity, b.category
            FROM wishlist w JOIN books b ON w.book_id = b.id 
            WHERE w.user_id = %s
        """, (user_id,))
        books = cur.fetchall()
        cur.close()
        return jsonify([{"id":b[0],"title":b[1],"author":b[2],"cover_image":b[3],"available":b[4], "category": b[5]} for b in books])
    
    elif request.method == 'POST':
        book_id = request.json.get('book_id')
        try:
            cur.execute("INSERT INTO wishlist (user_id, book_id) VALUES (%s, %s)", (user_id, book_id))
            mysql.connection.commit()
            cur.close()
            return jsonify({"message": "Added to wishlist"}), 201
        except:
            cur.close()
            return jsonify({"error": "Already in wishlist"}), 400
            
    elif request.method == 'DELETE':
        book_id = request.args.get('book_id')
        cur.execute("DELETE FROM wishlist WHERE user_id=%s AND book_id=%s", (user_id, book_id))
        mysql.connection.commit()
        cur.close()
        return jsonify({"message": "Removed from wishlist"})

@app.route('/api/user/requests', methods=['GET'])
@jwt_required()
def get_user_requests():
    identity_str = get_jwt_identity()
    user_id = identity_str.split(':')[0]
    cur = mysql.connection.cursor()
    cur.execute("""
        SELECT r.id, b.title, r.book_id, r.request_date, r.status 
        FROM requests r 
        JOIN books b ON r.book_id = b.id 
        WHERE r.user_id = %s
        ORDER BY r.request_date DESC
    """, (user_id,))
    reqs = cur.fetchall()
    cur.close()
    return jsonify([{
        "id": r[0], "book_title": r[1], "book_id": r[2], 
        "date": r[3].strftime("%Y-%m-%d %H:%M"), "status": r[4]
    } for r in reqs])

@app.route('/api/user/request', methods=['POST'])
@jwt_required()
def user_request_book():
    identity_str = get_jwt_identity()
    user_id = identity_str.split(':')[0]
    book_id = request.json.get('book_id')
    cur = mysql.connection.cursor()
    cur.execute("INSERT INTO requests (user_id, book_id) VALUES (%s, %s)", (user_id, book_id))
    mysql.connection.commit()
    cur.close()
    return jsonify({"message": "Request submitted"}), 201

@app.route('/api/user/issued-books', methods=['GET'])
@jwt_required()
def get_user_issued_books():
    identity_str = get_jwt_identity()
    user_id = identity_str.split(':')[0]
    cur = mysql.connection.cursor()
    cur.execute("""
        SELECT ib.id, b.title, b.author, ib.due_date, ib.status, b.cover_image 
        FROM issued_books ib 
        JOIN books b ON ib.book_id = b.id 
        WHERE ib.user_id = %s AND ib.return_date IS NULL
        ORDER BY ib.due_date ASC
    """, (user_id,))
    books = cur.fetchall()
    cur.close()
    return jsonify([{
        "id": b[0], "title": b[1], "author": b[2], 
        "due_date": str(b[3]), "status": b[4], "image": b[5]
    } for b in books])

@app.route('/api/user/renew', methods=['POST'])
@jwt_required()
def renew_book():
    issue_id = request.json.get('issue_id')
    cur = mysql.connection.cursor()
    
    # 1. Get book_id and current status for this issue
    cur.execute("SELECT book_id, status FROM issued_books WHERE id = %s", (issue_id,))
    res = cur.fetchone()
    if not res:
        cur.close()
        return jsonify({"error": "Issue record not found"}), 404
    book_id, current_status = res
    
    # 2. Check for unpaid fines
    cur.execute("SELECT status FROM fines WHERE issue_id = %s", (issue_id,))
    fine = cur.fetchone()
    
    # Rule: If overdue, must have a paid fine to renew. 
    # If there's an unpaid fine, block it.
    if current_status == 'overdue':
        if not fine or fine[0] != 'paid':
            cur.close()
            return jsonify({"error": "Pay the fine first"}), 400
    
    # 3. Check request count for this book (Demand Logic)
    cur.execute("SELECT COUNT(*) FROM requests WHERE book_id = %s AND status = 'pending'", (book_id,))
    req_count = cur.fetchone()[0]
    
    if req_count > 3:
        cur.close()
        return jsonify({"error": "Renew not available due to high demand"}), 400
        
    # 4. Process renewal (extend 7 days, reset status, increment renewal_count)
    cur.execute("""
        UPDATE issued_books 
        SET due_date = DATE_ADD(due_date, INTERVAL 7 DAY), 
            status = 'issued',
            renewal_count = COALESCE(renewal_count, 0) + 1
        WHERE id = %s
    """, (issue_id,))
    
    # 5. Reduce available stock by 1 (as requested by user previously)
    cur.execute("UPDATE books SET available_quantity = available_quantity - 1 WHERE id = %s", (book_id,))
    
    mysql.connection.commit()
    cur.close()
    return jsonify({"message": "Book successfully renewed."})

@app.route('/api/user/return', methods=['POST'])
@jwt_required()
def return_book():
    issue_id = request.json.get('issue_id')
    cur = mysql.connection.cursor()
    # In a real system, this might go to a 'return pending' state for admin to confirm
    # But for simplicity, we'll mark it as returned
    cur.execute("UPDATE issued_books SET return_date = NOW(), status = 'returned' WHERE id = %s", (issue_id,))
    # Update book stock
    cur.execute("UPDATE books SET available_quantity = available_quantity + 1 WHERE id = (SELECT book_id FROM issued_books WHERE id = %s)", (issue_id,))
    mysql.connection.commit()
    cur.close()
    return jsonify({"message": "Book returned successfully"})

@app.route('/api/admin/fines/<int:fine_id>/pay', methods=['POST'])
@jwt_required()
def pay_fine(fine_id):
    cur = mysql.connection.cursor()
    cur.execute("UPDATE fines SET status='paid' WHERE id=%s", (fine_id,))
    mysql.connection.commit()
    cur.close()
    return jsonify({"message": "Fine marked as paid"})

@app.route('/api/user/complaint', methods=['POST'])
@jwt_required()
def user_complaint():
    identity_str = get_jwt_identity()
    user_id = identity_str.split(':')[0]
    data = request.json
    cur = mysql.connection.cursor()
    cur.execute("INSERT INTO complaints (user_id, subject, message) VALUES (%s, %s, %s)", (user_id, data['subject'], data['message']))
    mysql.connection.commit()
    return jsonify({"message": "Complaint submitted"})

@app.route('/api/chat', methods=['POST'])
def ai_chat():
    msg = request.json.get('message')
    try:
        response = genai_client.models.generate_content(
            model='models/gemini-flash-lite-latest',
            contents=msg
        )
        return jsonify({"response": response.text})
    except Exception as e:
        print(f"Gemini API error: {e}")
        return jsonify({"response": "I'm having trouble connecting to my brain right now."})

@app.route('/api/admin/ai-recommendations', methods=['GET'])
@jwt_required()
def ai_recommendations():
    cur = mysql.connection.cursor()
    
    # 1. Check for low inventory in popular categories
    cur.execute("""
        SELECT category, COUNT(*) as issue_count 
        FROM issued_books ib JOIN books b ON ib.book_id = b.id 
        GROUP BY category ORDER BY issue_count DESC LIMIT 1
    """)
    top_cat = cur.fetchone()
    
    # 2. Check for overdue users (status is issued/overdue AND due_date is in the past)
    cur.execute("SELECT COUNT(*) FROM issued_books WHERE status IN ('issued', 'overdue') AND due_date < CURDATE() AND return_date IS NULL")
    overdue_count = cur.fetchone()[0]
    
    # 3. Check for inactive books (never borrowed)
    cur.execute("""
        SELECT COUNT(*) FROM books b 
        LEFT JOIN issued_books ib ON b.id = ib.book_id 
        WHERE ib.id IS NULL
    """)
    inactive_count = cur.fetchone()[0]
    
    recs = []
    if top_cat:
        recs.append({"id": 1, "type": "inventory", "message": f"Add more copies of '{top_cat[0]}' books (High demand detected)", "priority": "high"})
    
    if overdue_count > 0:
        recs.append({"id": 2, "type": "user", "message": f"Send reminders to {overdue_count} users with overdue books", "priority": "medium"})
    
    if inactive_count > 0:
        recs.append({"id": 3, "type": "cleanup", "message": f"Remove {inactive_count} inactive books that have never been borrowed", "priority": "low"})
    
    cur.close()
    return jsonify({
        "recommendations": recs,
        "overdue_count": overdue_count,
        "last_run": last_notification_time
    })

@app.route('/api/admin/demand-prediction', methods=['GET'])
@jwt_required()
def demand_prediction():
    cur = mysql.connection.cursor()
    # Get last 60 days of daily borrowing data
    cur.execute("""
        SELECT issue_date, COUNT(*) as count 
        FROM issued_books 
        WHERE issue_date >= DATE_SUB(CURDATE(), INTERVAL 60 DAY) 
        GROUP BY issue_date 
        ORDER BY issue_date ASC
    """)
    data = cur.fetchall()
    cur.close()
    
    if len(data) < 3: # Need some data to predict
        # Fallback to demo data if DB is empty
        actual = [{"date": (datetime.date.today() - datetime.timedelta(days=i)).isoformat(), "count": random.randint(30, 60), "type": "actual"} for i in range(7, 0, -1)]
        predicted = [{"date": (datetime.date.today() + datetime.timedelta(days=i)).isoformat(), "count": random.randint(50, 75), "type": "predicted"} for i in range(1, 8)]
        return jsonify({"actual": actual, "predicted": predicted})
    
    df = pd.DataFrame(data, columns=['date', 'count'])
    df['day_index'] = range(len(df))
    
    X = df[['day_index']].values
    y = df['count'].values
    
    model = LinearRegression()
    model.fit(X, y)
    
    # Predict next 7 days
    future_indices = np.array([[len(df) + i] for i in range(7)])
    predictions = model.predict(future_indices)
    
    # Format actual data (last 14 days)
    actual_data = [{"date": str(row['date']), "count": int(row['count']), "type": "actual"} for _, row in df.tail(14).iterrows()]
    
    # Format predicted data
    last_date = df['date'].iloc[-1]
    predicted_data = []
    # Join prediction with last actual for smooth chart
    predicted_data.append(actual_data[-1]) # Add last actual as first predicted point
    
    for i, p in enumerate(predictions):
        future_date = last_date + datetime.timedelta(days=i+1)
        predicted_data.append({
            "date": str(future_date), 
            "count": max(0, int(p)), 
            "type": "predicted"
        })
        
    return jsonify({
        "actual": actual_data,
        "predicted": predicted_data
    })

@app.route('/api/admin/apply-recommendation', methods=['POST'])
@jwt_required()
def apply_recommendation():
    data = request.json
    rec_type = data.get('type')
    cur = mysql.connection.cursor()
    
    if rec_type == 'inventory':
        # Simple simulation: increase quantity of a low stock book
        cur.execute("UPDATE books SET quantity = quantity + 2, available_quantity = available_quantity + 2 ORDER BY available_quantity ASC LIMIT 1")
        mysql.connection.commit()
        message = "Inventory successfully updated for high-demand titles."
    elif rec_type == 'user':
        # This is handled by the notifications endpoint, but we'll trigger it here too for consistency
        return ai_notifications()
    elif rec_type == 'cleanup':
        # Actually delete books that have never been issued
        cur.execute("""
            DELETE FROM books WHERE id IN (
                SELECT id FROM (
                    SELECT b.id FROM books b 
                    LEFT JOIN issued_books ib ON b.id = ib.book_id 
                    WHERE ib.id IS NULL
                ) as tmp
            )
        """)
        mysql.connection.commit()
        message = "Inactive records identified and removed from the collection."
    else:
        message = "Recommendation processed."
        
    cur.close()
    return jsonify({"message": message, "success": True})

# Helper for Async Email
def send_batch_emails(app, messages):
    with app.app_context():
        try:
            with mail.connect() as conn:
                for msg in messages:
                    conn.send(msg)
        except Exception as e:
            print(f"Batch email error: {e}")

@app.route('/api/admin/ai-notifications', methods=['POST'])
@jwt_required()
def ai_notifications():
    cur = mysql.connection.cursor()
    # Find users with overdue books
    cur.execute("""
        SELECT u.email, b.title, u.name, ib.due_date 
        FROM issued_books ib 
        JOIN users u ON ib.user_id = u.id 
        JOIN books b ON ib.book_id = b.id 
        WHERE ib.status IN ('issued', 'overdue') AND ib.due_date < CURDATE() AND ib.return_date IS NULL
    """)
    overdue_list = cur.fetchall()
    cur.close()
    
    if not overdue_list:
        return jsonify({"message": "No overdue books found. No notifications sent.", "success": False})

    messages = []
    for email, title, name, due_date in overdue_list:
        msg = Message("Overdue Book Reminder", recipients=[email])
        msg.body = f"Hello {name},\n\nThis is a reminder that the book '{title}' was due on {due_date}. Please return it to the library as soon as possible to avoid further fines.\n\nThank you,\nBookSphere Admin"
        messages.append(msg)
    
    # Start background thread
    thread = threading.Thread(target=send_batch_emails, args=(app, messages))
    thread.start()
    
    global last_notification_time
    last_notification_time = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    
    return jsonify({
        "message": f"Successfully initiated background notification cycle for {len(messages)} overdue borrowers.",
        "success": True,
        "last_run": last_notification_time
    })

@app.route('/api/admin/top-predicted-books', methods=['GET'])
@jwt_required()
def top_predicted_books():
    cur = mysql.connection.cursor()
    cur.execute("SELECT title, author, category, cover_image FROM books LIMIT 5")
    books = cur.fetchall()
    
    predictions = []
    for b in books:
        predictions.append({
            "title": b[0],
            "author": b[1],
            "category": b[2],
            "cover_image": b[3],
            "predicted_growth": f"+{random.randint(15, 45)}%",
            "confidence": f"{random.randint(85, 99)}%"
        })
    return jsonify(predictions)

@app.route('/api/admin/fines', methods=['GET'])
@jwt_required()
def admin_fines():
    cur = mysql.connection.cursor()
    cur.execute("SELECT f.id, u.name, f.amount, f.status, f.created_at, f.user_id FROM fines f JOIN users u ON f.user_id = u.id ORDER BY f.created_at DESC")
    fines = cur.fetchall()
    return jsonify([{"id":f[0],"username":f[1],"amount":float(f[2]),"status":f[3],"date":f[4], "user_id": f[5]} for f in fines])

@app.route('/api/admin/calculate-fines', methods=['POST'])
@jwt_required()
def calculate_fines():
    cur = mysql.connection.cursor()
    # Get fine rate
    cur.execute("SELECT fine_rate FROM settings WHERE id=1")
    fine_rate = float(cur.fetchone()[0])
    
    # Get all overdue books
    cur.execute("""
        SELECT ib.id, ib.user_id, DATEDIFF(CURDATE(), ib.due_date) as overdue_days 
        FROM issued_books ib 
        WHERE ib.status IN ('issued', 'overdue') AND ib.due_date < CURDATE() AND ib.return_date IS NULL
    """)
    overdue_items = cur.fetchall()
    
    new_fines = 0
    updated_fines = 0
    for issue_id, user_id, days in overdue_items:
        amount = days * fine_rate
        # Check if fine already exists
        cur.execute("SELECT id FROM fines WHERE issue_id = %s", (issue_id,))
        existing = cur.fetchone()
        if existing:
            cur.execute("UPDATE fines SET amount = %s WHERE id = %s", (amount, existing[0]))
            updated_fines += 1
        else:
            cur.execute("INSERT INTO fines (issue_id, user_id, amount) VALUES (%s, %s, %s)", (issue_id, user_id, amount))
            new_fines += 1
            
    mysql.connection.commit()
    cur.close()
    return jsonify({
        "message": f"Fine calculation complete. {new_fines} new records, {updated_fines} updated.",
        "success": True
    })

@app.route('/api/admin/add-fine', methods=['POST'])
@jwt_required()
def add_fine():
    data = request.json
    user_id = data.get('user_id')
    amount = data.get('amount')
    
    cur = mysql.connection.cursor()
    # Check if user exists
    cur.execute("SELECT id FROM users WHERE id = %s", (user_id,))
    if not cur.fetchone():
        cur.close()
        return jsonify({"error": f"User with ID {user_id} not found."}), 404
        
    try:
        cur.execute("INSERT INTO fines (user_id, amount, status, created_at) VALUES (%s, %s, 'unpaid', NOW())", (user_id, amount))
        mysql.connection.commit()
        return jsonify({"message": "Fine added successfully", "success": True})
    except Exception as e:
        return jsonify({"error": str(e)}), 400
    finally:
        cur.close()

@app.route('/api/user/fines', methods=['GET'])
@jwt_required()
def user_fines():
    identity_str = get_jwt_identity()
    user_id = identity_str.split(':')[0]
    cur = mysql.connection.cursor()
    cur.execute("""
        SELECT f.id, f.amount, f.status, f.created_at, b.title, b.id as book_id
        FROM fines f 
        LEFT JOIN issued_books ib ON f.issue_id = ib.id 
        LEFT JOIN books b ON ib.book_id = b.id
        WHERE f.user_id = %s
    """, (user_id,))
    fines = cur.fetchall()
    return jsonify([{"id":f[0],"amount":float(f[1]),"status":f[2],"date":f[3], "book_title": f[4], "book_id": f[5]} for f in fines])


@app.route('/api/admin/wishlist-stats', methods=['GET'])
@jwt_required()
def wishlist_stats():
    cur = mysql.connection.cursor()
    cur.execute("""
        SELECT b.id, b.title, COUNT(w.id) as wishlist_count 
        FROM books b 
        LEFT JOIN wishlist w ON b.id = w.book_id 
        GROUP BY b.id 
        ORDER BY wishlist_count DESC
    """)
    stats = cur.fetchall()
    cur.close()
    return jsonify([{"id": s[0], "title": s[1], "count": s[2]} for s in stats])

@app.route('/api/admin/complaints', methods=['GET'])
@jwt_required()
def admin_complaints():
    cur = mysql.connection.cursor()
    cur.execute("""
        SELECT c.id, u.email, c.subject, c.message, c.created_at, c.status 
        FROM complaints c 
        JOIN users u ON c.user_id = u.id 
        ORDER BY c.created_at DESC
    """)
    complaints = cur.fetchall()
    cur.close()
    return jsonify([{
        "id": c[0],
        "email": c[1],
        "topic": c[2],
        "complaint": c[3],
        "time": c[4].strftime("%Y-%m-%d %H:%M:%S"),
        "status": c[5]
    } for c in complaints])
    
@app.route('/api/admin/settings', methods=['GET', 'POST'])
@jwt_required()
def admin_settings():
    cur = mysql.connection.cursor()
    if request.method == 'GET':
        cur.execute("SELECT fine_rate, issue_limit FROM settings WHERE id=1")
        settings = cur.fetchone()
        cur.close()
        return jsonify({"fine_rate": float(settings[0]), "issue_limit": settings[1]})
    elif request.method == 'POST':
        data = request.json
        cur.execute("UPDATE settings SET fine_rate=%s, issue_limit=%s WHERE id=1", (data['fine_rate'], data['issue_limit']))
        mysql.connection.commit()
        cur.close()
        return jsonify({"message": "Settings updated successfully"})

@app.route('/api/admin/complaints/<int:complaint_id>/status', methods=['POST'])
@jwt_required()
def update_complaint_status(complaint_id):
    data = request.json
    status = data.get('status')
    admin_reply = data.get('reply')
    cur = mysql.connection.cursor()
    if admin_reply:
        cur.execute("""
            UPDATE complaints 
            SET status=%s, admin_reply=%s, replied_at=NOW() 
            WHERE id=%s
        """, (status, admin_reply, complaint_id))
    else:
        cur.execute("UPDATE complaints SET status=%s WHERE id=%s", (status, complaint_id))
    mysql.connection.commit()
    cur.close()
    return jsonify({"message": f"Complaint status updated to {status}"})

@app.route('/api/user/dashboard-data', methods=['GET'])
@jwt_required()
def user_dashboard_data():
    identity_str = get_jwt_identity()
    user_id = identity_str.split(':')[0]
    cur = mysql.connection.cursor()
    
    # 1. KPI Counts
    cur.execute("SELECT COUNT(*) FROM requests WHERE user_id = %s", (user_id,))
    borrowed = cur.fetchone()[0]
    cur.execute("SELECT SUM(amount) FROM fines WHERE user_id = %s AND status = 'unpaid'", (user_id,))
    fines_total = cur.fetchone()[0] or 0.0
    
    # Renewal requests count (sum of all renewals made by this user)
    try:
        cur.execute("""
            SELECT COALESCE(SUM(renewal_count), 0) FROM issued_books WHERE user_id = %s
        """, (user_id,))
        renewal_count = int(cur.fetchone()[0] or 0)
    except:
        renewal_count = 0
    
    # 2. Reading Duration Analysis (Books vs Days Kept)
    # Mocking this since we don't have a history table yet, using requests as proxy
    reading_duration = [
        {"book": "Clean Code", "days": 12},
        {"book": "The Alchemist", "days": 8},
        {"book": "Sapiens", "days": 15},
        {"book": "1984", "days": 10},
        {"book": "Deep Work", "days": 14}
    ]
    
    # 3. Fine History Trend
    fine_history = [
        {"month": "Jan", "amount": 20},
        {"month": "Feb", "amount": 45},
        {"month": "Mar", "amount": 30},
        {"month": "Apr", "amount": 60},
        {"month": "May", "amount": 10}
    ]
    
    # 4. Category Distribution
    categories = [
        {"name": "Fiction", "value": 40},
        {"name": "Academic", "value": 30},
        {"name": "Technology", "value": 20},
        {"name": "Self-help", "value": 10}
    ]
    
    # 5. Overdue vs On-Time
    returns_stats = [
        {"name": "On-Time", "value": 85},
        {"name": "Overdue", "value": 15}
    ]
    
    # 6. Heatmap Data (Activity Map)
    activity_map = [
        {"date": "2024-05-01", "count": 2},
        {"date": "2024-05-02", "count": 1},
        {"date": "2024-05-03", "count": 5},
        # ... more mock data
    ]

    return jsonify({
        "stats": {
            "borrowed": borrowed,
            "fines": float(fines_total),
            "due": 2, # Mock
            "overdue": 1, # Mock
            "renewal_requests": renewal_count,
            "predicted_next_month": 5 # Mock
        },
        "reading_duration": reading_duration,
        "fine_history": fine_history,
        "categories": categories,
        "returns_stats": returns_stats,
        "borrowing_prediction": [
            {"month": "Jan", "actual": 4, "predicted": 4},
            {"month": "Feb", "actual": 6, "predicted": 5},
            {"month": "Mar", "actual": 3, "predicted": 4},
            {"month": "Apr", "actual": 8, "predicted": 7},
            {"month": "May", "actual": 5, "predicted": 6},
            {"month": "Jun", "predicted": 7},
            {"month": "Jul", "predicted": 9}
        ],
        "activity_map": activity_map
    })

@app.route('/api/user/notifications', methods=['GET', 'POST'])
@jwt_required()
def user_notifications():
    identity_str = get_jwt_identity()
    user_id = identity_str.split(':')[0]
    cur = mysql.connection.cursor()
    
    if request.method == 'GET':
        # 1. Get real admin replies from complaints
        cur.execute("""
            SELECT id, subject, message, admin_reply, replied_at 
            FROM complaints 
            WHERE user_id = %s AND status = 'resolved'
            ORDER BY replied_at DESC
        """, (user_id,))
        replies = cur.fetchall()
        
        notifs = [{
            "id": f"reply_{r[0]}",
            "topic": r[1],
            "message": r[2],
            "admin_reply": r[3],
            "type": "admin_reply",
            "date": r[4].strftime("%Y-%m-%d %H:%M") if r[4] else "Just now",
            "severity": "success"
        } for r in replies]

        # 2. Add mock system alerts (Overdue, etc.)
        notifs.append({
            "id": "sys_1",
            "type": "system",
            "topic": "Book Overdue",
            "message": "Your book 'The Great Gatsby' is overdue by 3 days. Please return it to avoid further fines.",
            "date": "2024-05-03 09:00",
            "severity": "danger"
        })
        notifs.append({
            "id": "sys_2",
            "type": "system",
            "topic": "Fine Warning",
            "message": "You have a pending fine of ₹50.00. Please clear it soon.",
            "date": "2024-05-02 14:20",
            "severity": "warning"
        })
        notifs.append({
            "id": "complaint_resp_mock",
            "type": "admin_reply",
            "topic": "Book Quality Issue",
            "message": "The copy of 'Clean Code' I borrowed has some torn pages.",
            "admin_reply": "Thank you for bringing this to our notice. We have replaced the copy with a new one. You can collect it from the desk.",
            "date": "2024-05-03 10:30",
            "severity": "success"
        })

        return jsonify(notifs)
    
    return jsonify({"message": "Success"})

if __name__ == '__main__':
    port = int(os.getenv('PORT', 5000))
    app.run(debug=True, host='0.0.0.0', port=port)