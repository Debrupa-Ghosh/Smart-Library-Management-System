import MySQLdb

try:
    db = MySQLdb.connect(host="localhost", user="root", passwd="Debrupa@2005", db="smart_library")
    cursor = db.cursor()
    cursor.execute("SELECT id, title, cover_image FROM books WHERE title LIKE '%C programming%'")
    rows = cursor.fetchall()
    for row in rows:
        print(f"ID: {row[0]} | Title: {row[1]} | URL Length: {len(row[2]) if row[2] else 0}")
        print(f"URL: {row[2]}")
except Exception as e:
    print(f"Error: {e}")
finally:
    db.close()
