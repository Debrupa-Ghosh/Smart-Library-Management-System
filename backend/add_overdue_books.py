import MySQLdb
import datetime
import random

try:
    db = MySQLdb.connect(host="localhost", user="root", passwd="Debrupa@2005", db="smart_library")
    cursor = db.cursor()
    
    user_id = 43
    today = datetime.date.today()
    
    # Get 2 books that are not currently issued to this user
    cursor.execute("""
        SELECT id, title FROM books 
        WHERE id NOT IN (SELECT book_id FROM issued_books WHERE user_id=%s AND return_date IS NULL)
        LIMIT 2
    """, (user_id,))
    books = cursor.fetchall()
    
    if not books:
        print("No new books available to issue.")
    else:
        for book in books:
            book_id = book[0]
            # Set issue date to 20 days ago, so it's overdue (due after 14 days)
            issue_date = today - datetime.timedelta(days=20)
            due_date = issue_date + datetime.timedelta(days=14) # Overdue by 6 days
            status = 'overdue'
            
            cursor.execute("INSERT INTO issued_books (book_id, user_id, issue_date, due_date, status) VALUES (%s, %s, %s, %s, %s)",
                           (book_id, user_id, issue_date, due_date, status))
            
            # Update stock
            cursor.execute("UPDATE books SET available_quantity = available_quantity - 1 WHERE id=%s", (book_id,))
            
        db.commit()
        print(f"Added {len(books)} overdue books to user {user_id} successfully.")
    
    db.close()
except Exception as e:
    print(f"Error: {e}")
