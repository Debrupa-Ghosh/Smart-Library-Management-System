import MySQLdb
import random
from datetime import datetime, timedelta

try:
    db = MySQLdb.connect(host="localhost", user="root", passwd="Debrupa@2005", db="smart_library")
    cursor = db.cursor()
    
    # Get some user IDs and book IDs
    cursor.execute("SELECT id FROM users WHERE role='user'")
    user_ids = [r[0] for r in cursor.fetchall()]
    
    cursor.execute("SELECT id FROM books")
    book_ids = [r[0] for r in cursor.fetchall()]
    
    if not user_ids or not book_ids:
        print("Need users and books to seed requests!")
    else:
        # Add 35 more items
        for i in range(35):
            u_id = random.choice(user_ids)
            b_id = random.choice(book_ids)
            
            # Mix of status
            dice = random.random()
            if dice < 0.6: # 60% Pending
                cursor.execute("INSERT INTO requests (user_id, book_id, status) VALUES (%s, %s, 'pending')", (u_id, b_id))
            elif dice < 0.8: # 20% Approved
                cursor.execute("INSERT INTO requests (user_id, book_id, status) VALUES (%s, %s, 'approved')", (u_id, b_id))
            else: # 20% Overdue (Simulated by adding to issued_books with past due date)
                issue_date = datetime.now() - timedelta(days=20)
                due_date = datetime.now() - timedelta(days=6)
                cursor.execute("INSERT INTO issued_books (book_id, user_id, issue_date, due_date, status) VALUES (%s, %s, %s, %s, 'overdue')", 
                               (b_id, u_id, issue_date, due_date))
        
        db.commit()
        print("Added 35 sample records (Requests & Overdue books).")
        
except Exception as e:
    print(f"Error: {e}")
finally:
    db.close()
