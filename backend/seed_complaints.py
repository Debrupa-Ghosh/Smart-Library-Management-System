import MySQLdb

def seed_complaints():
    try:
        db = MySQLdb.connect(host="localhost", user="root", passwd="Debrupa@2005", db="smart_library")
        cursor = db.cursor()
        
        complaints = [
            (2, "Damaged Book", "The book I borrowed has several missing pages."),
            (3, "Fine Dispute", "I returned the book on Monday, but the system still shows it as overdue."),
            (4, "App Issue", "The mobile app crashes whenever I try to search for a book."),
            (5, "Suggestion", "It would be great if you could add a section for graphic novels."),
            (6, "Late Return", "I will be returning my book 2 days late due to an emergency.")
        ]
        
        for u_id, sub, msg in complaints:
            cursor.execute("INSERT INTO complaints (user_id, subject, message) VALUES (%s, %s, %s)", (u_id, sub, msg))
        
        db.commit()
        print(f"Successfully inserted {len(complaints)} complaints.")
        
        cursor.execute("SELECT COUNT(*) FROM complaints")
        print(f"Current count: {cursor.fetchone()[0]}")
        
    except Exception as e:
        print(f"Error: {e}")
    finally:
        if 'db' in locals():
            db.close()

if __name__ == "__main__":
    seed_complaints()
