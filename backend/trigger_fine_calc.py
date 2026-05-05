import MySQLdb
import datetime

try:
    db = MySQLdb.connect(host="localhost", user="root", passwd="Debrupa@2005", db="smart_library")
    cursor = db.cursor()
    
    # Get fine rate
    cursor.execute("SELECT fine_rate FROM settings WHERE id=1")
    res = cursor.fetchone()
    fine_rate = float(res[0]) if res else 10.0
    
    # Get all overdue books
    cursor.execute("""
        SELECT ib.id, ib.user_id, DATEDIFF(CURDATE(), ib.due_date) as overdue_days 
        FROM issued_books ib 
        WHERE ib.status IN ('issued', 'overdue') AND ib.due_date < CURDATE() AND ib.return_date IS NULL
    """)
    overdue_items = cursor.fetchall()
    
    for issue_id, user_id, days in overdue_items:
        amount = days * fine_rate
        cursor.execute("SELECT id FROM fines WHERE issue_id = %s", (issue_id,))
        existing = cursor.fetchone()
        if existing:
            cursor.execute("UPDATE fines SET amount = %s WHERE id = %s", (amount, existing[0]))
        else:
            cursor.execute("INSERT INTO fines (issue_id, user_id, amount, status) VALUES (%s, %s, %s, 'unpaid')", (issue_id, user_id, amount))
            
    db.commit()
    print("Fines calculated successfully.")
    db.close()
except Exception as e:
    print(f"Error: {e}")
