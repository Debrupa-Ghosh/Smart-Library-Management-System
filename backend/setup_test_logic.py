import MySQLdb
import datetime

try:
    db = MySQLdb.connect(host="localhost", user="root", passwd="Debrupa@2005", db="smart_library")
    cursor = db.cursor()
    
    # Force some books to be overdue with a date in the past
    # User 43, Books 6 and 7
    past_date = datetime.date(2026, 4, 1)
    
    cursor.execute("UPDATE issued_books SET due_date = %s, status = 'overdue' WHERE user_id = 43 AND book_id IN (6, 7)", (past_date,))
    
    # Create an unpaid fine for book 6
    cursor.execute("SELECT id FROM issued_books WHERE user_id = 43 AND book_id = 6")
    issue_id_6 = cursor.fetchone()[0]
    cursor.execute("INSERT IGNORE INTO fines (issue_id, user_id, amount, status) VALUES (%s, %s, %s, 'unpaid')", (issue_id_6, 43, 50.0))
    
    # Create a paid fine for book 7 (to test that it CAN be renewed)
    cursor.execute("SELECT id FROM issued_books WHERE user_id = 43 AND book_id = 7")
    issue_id_7 = cursor.fetchone()[0]
    cursor.execute("INSERT IGNORE INTO fines (issue_id, user_id, amount, status) VALUES (%s, %s, %s, 'paid')", (issue_id_7, 43, 20.0))
    
    # Add high demand for book 1 (The Great Gatsby)
    # Add 4 pending requests for book 1
    for i in range(4):
        cursor.execute("INSERT INTO requests (user_id, book_id, status) VALUES (%s, %s, 'pending')", (i+1, 1))
        
    db.commit()
    print("Test data setup successfully.")
    db.close()
except Exception as e:
    print(f"Error: {e}")
