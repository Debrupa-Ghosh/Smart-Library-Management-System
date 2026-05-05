import MySQLdb
import datetime
import random

try:
    db = MySQLdb.connect(host="localhost", user="root", passwd="Debrupa@2005", db="smart_library")
    cursor = db.cursor()
    
    user_id = 43
    
    # Get some books
    cursor.execute("SELECT id, title FROM books LIMIT 5")
    books = cursor.fetchall()
    
    today = datetime.date.today()
    
    for book in books:
        book_id = book[0]
        # Check if already issued
        cursor.execute("SELECT id FROM issued_books WHERE user_id=%s AND book_id=%s AND return_date IS NULL", (user_id, book_id))
        if cursor.fetchone():
            continue
            
        # Issue book
        issue_date = today - datetime.timedelta(days=random.randint(1, 10))
        due_date = issue_date + datetime.timedelta(days=14)
        status = 'issued' if due_date >= today else 'overdue'
        
        cursor.execute("INSERT INTO issued_books (book_id, user_id, issue_date, due_date, status) VALUES (%s, %s, %s, %s, %s)",
                       (book_id, user_id, issue_date, due_date, status))
        
        # Update stock
        cursor.execute("UPDATE books SET available_quantity = available_quantity - 1 WHERE id=%s", (book_id,))
        
    db.commit()
    print(f"Issued books to user {user_id} successfully.")
    db.close()
except Exception as e:
    print(f"Error: {e}")
