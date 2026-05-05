import MySQLdb
try:
    db = MySQLdb.connect(host="localhost", user="root", passwd="Debrupa@2005", db="smart_library")
    cursor = db.cursor()
    cursor.execute("SELECT id, name, email, role FROM users")
    users = cursor.fetchall()
    for user in users:
        print(f"ID: {user[0]}, Name: {user[1]}, Email: {user[2]}, Role: {user[3]}")
    db.close()
except Exception as e:
    print(f"Error: {e}")
