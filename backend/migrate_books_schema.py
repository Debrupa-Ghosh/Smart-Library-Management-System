import MySQLdb

try:
    db = MySQLdb.connect(host="localhost", user="root", passwd="Debrupa@2005", db="smart_library")
    cursor = db.cursor()
    cursor.execute("ALTER TABLE books MODIFY COLUMN cover_image TEXT")
    db.commit()
    print("Books table updated: cover_image is now TEXT")
except Exception as e:
    print(f"Error: {e}")
finally:
    db.close()
