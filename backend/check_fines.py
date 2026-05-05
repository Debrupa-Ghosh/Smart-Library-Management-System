import MySQLdb
try:
    db = MySQLdb.connect(host="localhost", user="root", passwd="Debrupa@2005", db="smart_library")
    cursor = db.cursor()
    user_id = 43
    cursor.execute("SELECT f.id, f.issue_id, f.amount, f.status, b.title FROM fines f JOIN issued_books ib ON f.issue_id = ib.id JOIN books b ON ib.book_id = b.id WHERE f.user_id = %s", (user_id,))
    fines = cursor.fetchall()
    print(f"Fines for user {user_id}:")
    for f in fines:
        print(f"ID: {f[0]}, IssueID: {f[1]}, Amount: {f[2]}, Status: {f[3]}, Book: {f[4]}")
    db.close()
except Exception as e:
    print(f"Error: {e}")
