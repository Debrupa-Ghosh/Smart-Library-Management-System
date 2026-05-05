import MySQLdb
try:
    db = MySQLdb.connect(host="localhost", user="root", passwd="Debrupa@2005", db="smart_library")
    cursor = db.cursor()
    cursor.execute("SELECT email, role FROM users WHERE role = 'admin'")
    admin = cursor.fetchone()
    if admin:
        print(f"Admin Email: {admin[0]}")
    else:
        print("No admin user found.")
    db.close()
except Exception as e:
    print(f"Error: {e}")
