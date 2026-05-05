import MySQLdb

try:
    db = MySQLdb.connect(host="localhost", user="root", passwd="Debrupa@2005", db="smart_library")
    cursor = db.cursor()
    
    title = "The Silent Patient"
    
    # 1. Get all IDs for the book
    cursor.execute("SELECT id FROM books WHERE title = %s", (title,))
    ids = [r[0] for r in cursor.fetchall()]
    
    if len(ids) <= 1:
        print(f"No duplicates found for '{title}'.")
    else:
        primary_id = ids[0]
        duplicates = ids[1:]
        
        print(f"Primary ID: {primary_id}")
        print(f"Duplicate IDs to remove: {duplicates}")
        
        # 2. Update child records to point to primary_id
        for dup_id in duplicates:
            cursor.execute("UPDATE requests SET book_id = %s WHERE book_id = %s", (primary_id, dup_id))
            cursor.execute("UPDATE issued_books SET book_id = %s WHERE book_id = %s", (primary_id, dup_id))
            cursor.execute("UPDATE wishlist SET book_id = %s WHERE book_id = %s", (primary_id, dup_id))
        
        # 3. Update primary book stock
        cursor.execute("UPDATE books SET available_quantity = 23, quantity = 25 WHERE id = %s", (primary_id,))
        
        # 4. Delete duplicates
        for dup_id in duplicates:
            cursor.execute("DELETE FROM books WHERE id = %s", (dup_id,))
            
        db.commit()
        print(f"Successfully merged '{title}' into ID {primary_id} with stock 23/25.")
        
except Exception as e:
    db.rollback()
    print(f"Error: {e}")
finally:
    db.close()
