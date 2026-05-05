import MySQLdb

try:
    db = MySQLdb.connect(host="localhost", user="root", passwd="Debrupa@2005", db="smart_library")
    cursor = db.cursor()
    cursor.execute("ALTER TABLE users ADD COLUMN IF NOT EXISTS profile_image TEXT")
    db.commit()
    print("Database updated successfully!")
except Exception as e:
    print(f"Error: {e}")
finally:
    db.close()
