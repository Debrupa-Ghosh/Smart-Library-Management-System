import MySQLdb
try:
    db = MySQLdb.connect(host="localhost", user="root", passwd="Debrupa@2005", db="smart_library")
    cursor = db.cursor()
    cursor.execute("SELECT id, title FROM books")
    books = cursor.fetchall()
    for b in books:
        print(f"ID: {b[0]}, Title: {b[1]}")
    db.close()
except Exception as e:
    print(f"Error: {e}")
