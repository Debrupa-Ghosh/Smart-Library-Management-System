import MySQLdb
try:
    db = MySQLdb.connect(host="localhost", user="root", passwd="Debrupa@2005", db="smart_library")
    cursor = db.cursor()
    cursor.execute("SELECT id, book_id, due_date, status FROM issued_books WHERE user_id = 43 AND return_date IS NULL")
    books = cursor.fetchall()
    for b in books:
        print(f"ID: {b[0]}, BookID: {b[1]}, DueDate: {b[2]}, Status: {b[3]}")
    db.close()
except Exception as e:
    print(f"Error: {e}")
