import MySQLdb

try:
    db = MySQLdb.connect(host="localhost", user="root", passwd="Debrupa@2005", db="smart_library")
    cursor = db.cursor()
    cursor.execute("ALTER TABLE users MODIFY COLUMN profile_image LONGTEXT")
    db.commit()
    print("Database updated to LONGTEXT successfully!")
except Exception as e:
    print(f"Error: {e}")
finally:
    db.close()
