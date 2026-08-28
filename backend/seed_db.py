import os
try:
    import pymysql
    pymysql.install_as_MySQLdb()
except ImportError:
    pass
import MySQLdb
import random
import datetime
from passlib.hash import pbkdf2_sha256
from dotenv import load_dotenv
load_dotenv()

def seed_data():
    host = os.getenv("MYSQL_HOST", "localhost")
    user = os.getenv("MYSQL_USER", "root")
    passwd = os.getenv("MYSQL_PASSWORD", "")
    port = int(os.getenv("MYSQL_PORT", 3306))
    db_name = os.getenv("MYSQL_DB", "smart_library")
    ssl_req = os.getenv("MYSQL_SSL", "").lower() in ["required", "true", "1"]

    connect_kwargs = {
        "host": host,
        "user": user,
        "passwd": passwd,
        "port": port,
        "db": db_name
    }
    if ssl_req:
        connect_kwargs["ssl"] = {"check_hostname": False}

    try:
        db = MySQLdb.connect(**connect_kwargs)
        cursor = db.cursor()
        
        # Clean up old data
        cursor.execute("SET FOREIGN_KEY_CHECKS = 0")
        cursor.execute("TRUNCATE TABLE issued_books")
        cursor.execute("TRUNCATE TABLE fines")
        # Keep users if you want to keep admin, or truncate and re-add admin
        cursor.execute("DELETE FROM users WHERE role != 'admin'")
        cursor.execute("SET FOREIGN_KEY_CHECKS = 1")
        
        # Sample Books
        categories = ['Fiction', 'Science', 'History', 'Technology', 'Biography']
        books = [
            ("The Great Gatsby", "F. Scott Fitzgerald", "Fiction", "https://covers.openlibrary.org/b/id/7222246-M.jpg"),
            ("A Brief History of Time", "Stephen Hawking", "Science", "https://covers.openlibrary.org/b/id/10521270-M.jpg"),
            ("Steve Jobs", "Walter Isaacson", "Biography", "https://covers.openlibrary.org/b/id/8231856-M.jpg"),
            ("Clean Code", "Robert C. Martin", "Technology", "https://covers.openlibrary.org/b/id/12649065-M.jpg"),
            ("Sapiens", "Yuval Noah Harari", "History", "https://covers.openlibrary.org/b/id/12536440-M.jpg"),
            ("The Hobbit", "J.R.R. Tolkien", "Fiction", "https://covers.openlibrary.org/b/id/6979861-M.jpg"),
            ("Atomic Habits", "James Clear", "Biography", "https://covers.openlibrary.org/b/id/12884400-M.jpg"),
            ("Deep Work", "Cal Newport", "Technology", "https://covers.openlibrary.org/b/id/12649070-M.jpg"),
            ("The Silent Patient", "Alex Michaelides", "Fiction", "https://covers.openlibrary.org/b/id/8512140-M.jpg"),
            ("Educated", "Tara Westover", "Biography", "https://covers.openlibrary.org/b/id/8512144-M.jpg"),
            ("Thinking, Fast and Slow", "Daniel Kahneman", "Science", "https://covers.openlibrary.org/b/id/12649080-M.jpg")
        ]
        
        for title, author, cat, img in books:
            qty = random.randint(5, 15)
            cursor.execute("INSERT IGNORE INTO books (title, author, category, cover_image, quantity, available_quantity) VALUES (%s, %s, %s, %s, %s, %s)",
                           (title, author, cat, img, qty, qty))
            
        # Sample Users with varied registration dates
        today = datetime.date.today()
        for i in range(20):
            name = f"User_{i}"
            email = f"user{i}@example.com"
            pwd = pbkdf2_sha256.hash("user123")
            reg_date = today - datetime.timedelta(days=random.randint(0, 365))
            cursor.execute("INSERT IGNORE INTO users (name, email, password, role, created_at) VALUES (%s, %s, %s, %s, %s)",
                           (name, email, pwd, "user", reg_date))
            
        # Issue some books spanning 12 months
        cursor.execute("SELECT id FROM users WHERE role='user'")
        user_ids = [r[0] for r in cursor.fetchall()]
        cursor.execute("SELECT id FROM books")
        book_ids = [r[0] for r in cursor.fetchall()]
        
        # Add Issued/Returned Books
        for i in range(120):
            u_id = random.choice(user_ids)
            b_id = random.choice(book_ids)
            # Seed data over last 12 months
            issue_date = today - datetime.timedelta(days=random.randint(5, 330))
            due_date = issue_date + datetime.timedelta(days=14)
            
            # Randomly decide status
            rand = random.random()
            if rand < 0.7: # 70% returned
                return_date = issue_date + datetime.timedelta(days=random.randint(2, 25))
                status = 'returned'
                cursor.execute("INSERT INTO issued_books (book_id, user_id, issue_date, due_date, return_date, status) VALUES (%s, %s, %s, %s, %s, %s)",
                               (b_id, u_id, issue_date, due_date, return_date, status))
            else:
                status = 'issued' if due_date >= today else 'overdue'
                cursor.execute("INSERT INTO issued_books (book_id, user_id, issue_date, due_date, status) VALUES (%s, %s, %s, %s, %s)",
                               (b_id, u_id, issue_date, due_date, status))
                if status == 'issued':
                    cursor.execute("UPDATE books SET available_quantity = available_quantity - 1 WHERE id=%s", (b_id,))

        # Add some Fines
        cursor.execute("SELECT id, user_id FROM issued_books")
        issued_records = cursor.fetchall()
        for issue_id, user_id in issued_records[:5]:
            amount = random.randint(20, 100)
            status = random.choice(['paid', 'unpaid'])
            cursor.execute("INSERT INTO fines (issue_id, user_id, amount, status) VALUES (%s, %s, %s, %s)",
                           (issue_id, user_id, amount, status))

        # Seed Requests
        cursor.execute("TRUNCATE TABLE requests")
        for i in range(15):
            u_id = random.choice(user_ids)
            b_id = random.choice(book_ids)
            status = random.choice(['pending', 'approved', 'rejected'])
            req_date = today - datetime.timedelta(days=random.randint(0, 10))
            cursor.execute("INSERT INTO requests (user_id, book_id, request_date, status) VALUES (%s, %s, %s, %s)",
                           (u_id, b_id, req_date, status))

        # Seed Wishlist
        cursor.execute("TRUNCATE TABLE wishlist")
        for i in range(30):
            u_id = random.choice(user_ids)
            b_id = random.choice(book_ids)
            cursor.execute("INSERT IGNORE INTO wishlist (user_id, book_id) VALUES (%s, %s)", (u_id, b_id))

        db.commit()
        print("Data seeded successfully with extra records!")
        
    except MySQLdb.Error as e:
        print(f"Error: {e}")
    finally:
        if 'db' in locals():
            db.close()

if __name__ == "__main__":
    seed_data()
