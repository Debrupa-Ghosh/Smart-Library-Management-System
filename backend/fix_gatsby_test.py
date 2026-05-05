import MySQLdb
import datetime

try:
    db = MySQLdb.connect(host="localhost", user="root", passwd="Debrupa@2005", db="smart_library")
    cursor = db.cursor()
    
    user_id = 43
    book_id_gatsby = 1
    
    # Issue The Great Gatsby to user 43 if not already issued
    cursor.execute("SELECT id FROM issued_books WHERE user_id = %s AND book_id = %s AND return_date IS NULL", (user_id, book_id_gatsby))
    if not cursor.fetchone():
        today = datetime.date.today()
        due_date = today + datetime.timedelta(days=14)
        cursor.execute("INSERT INTO issued_books (book_id, user_id, issue_date, due_date, status) VALUES (%s, %s, %s, %s, 'issued')",
                       (book_id_gatsby, user_id, today, due_date))
        cursor.execute("UPDATE books SET available_quantity = available_quantity - 1 WHERE id = %s", (book_id_gatsby,))
    
    # Ensure > 3 pending requests exist for Gatsby
    cursor.execute("SELECT COUNT(*) FROM requests WHERE book_id = %s AND status = 'pending'", (book_id_gatsby,))
    count = cursor.fetchone()[0]
    if count <= 3:
        for i in range(4 - count):
            cursor.execute("INSERT INTO requests (user_id, book_id, status) VALUES (%s, %s, 'pending')", (999+i, book_id_gatsby))
            
    db.commit()
    print("Gatsby issued and requests added.")
    db.close()
except Exception as e:
    print(f"Error: {e}")
