import MySQLdb
import random
import datetime

def seed_extra_data():
    try:
        db = MySQLdb.connect(host="localhost", user="root", passwd="Debrupa@2005", db="smart_library")
        cursor = db.cursor()
        
        # Get users and books
        cursor.execute("SELECT id FROM users WHERE role='user'")
        user_ids = [r[0] for r in cursor.fetchall()]
        cursor.execute("SELECT id FROM books")
        book_ids = [r[0] for r in cursor.fetchall()]
        
        if not user_ids or not book_ids:
            print("Error: No users or books found to seed requests.")
            return

        # 1. Add 20 Book Requests
        print("Adding 20 book requests...")
        for _ in range(20):
            u_id = random.choice(user_ids)
            b_id = random.choice(book_ids)
            # Create requests in the last 7 days
            request_date = datetime.datetime.now() - datetime.timedelta(days=random.randint(0, 7))
            cursor.execute("INSERT INTO requests (user_id, book_id, request_date, status) VALUES (%s, %s, %s, 'pending')",
                           (u_id, b_id, request_date))
            
        # 2. Seed Wishlist Data (to fix the 0 count issue)
        print("Adding wishlist data...")
        # Clear existing wishlist if needed or just add more
        # cursor.execute("TRUNCATE TABLE wishlist") 
        for _ in range(50):
            u_id = random.choice(user_ids)
            b_id = random.choice(book_ids)
            # Use INSERT IGNORE if there's a unique constraint, but there isn't one in setup_db.py
            # Let's add a check to avoid duplicates for the same user-book pair if we want
            cursor.execute("SELECT id FROM wishlist WHERE user_id = %s AND book_id = %s", (u_id, b_id))
            if not cursor.fetchone():
                cursor.execute("INSERT INTO wishlist (user_id, book_id) VALUES (%s, %s)", (u_id, b_id))

        db.commit()
        print("Successfully seeded 20 requests and wishlist data!")
        
    except MySQLdb.Error as e:
        print(f"Error: {e}")
    finally:
        if 'db' in locals():
            db.close()

if __name__ == "__main__":
    seed_extra_data()
