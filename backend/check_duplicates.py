import MySQLdb

try:
    db = MySQLdb.connect(host="localhost", user="root", passwd="Debrupa@2005", db="smart_library")
    cursor = db.cursor()
    cursor.execute("SELECT id, title, author, available_quantity, quantity FROM books WHERE title LIKE '%The Silent Patient%'")
    rows = cursor.fetchall()
    print("Found the following records for 'The Silent Patient':")
    for r in rows:
        print(f"ID: {r[0]} | Title: {r[1]} | Author: {r[2]} | Stock: {r[3]}/{r[4]}")
except Exception as e:
    print(f"Error: {e}")
finally:
    db.close()
