import MySQLdb

try:
    db = MySQLdb.connect(host="localhost", user="root", passwd="Debrupa@2005", db="smart_library")
    cursor = db.cursor()
    
    # 1. Find all titles that have duplicates
    cursor.execute("SELECT title, COUNT(*) FROM books GROUP BY title HAVING COUNT(*) > 1")
    duplicates_info = cursor.fetchall()
    
    if not duplicates_info:
        print("No duplicate book titles found.")
    else:
        print(f"Found {len(duplicates_info)} titles with duplicates.")
        
        for title, count in duplicates_info:
            print(f"\nMerging '{title}' ({count} entries)...")
            
            # 2. Get all IDs and stocks for this title
            cursor.execute("SELECT id, quantity, available_quantity FROM books WHERE title = %s", (title,))
            all_records = cursor.fetchall()
            
            ids = [r[0] for r in all_records]
            total_qty = sum(r[1] for r in all_records)
            total_available = sum(r[2] for r in all_records)
            
            primary_id = ids[0]
            duplicate_ids = ids[1:]
            
            # 3. Update child records to point to primary_id
            for dup_id in duplicate_ids:
                cursor.execute("UPDATE requests SET book_id = %s WHERE book_id = %s", (primary_id, dup_id))
                cursor.execute("UPDATE issued_books SET book_id = %s WHERE book_id = %s", (primary_id, dup_id))
                cursor.execute("UPDATE wishlist SET book_id = %s WHERE book_id = %s", (primary_id, dup_id))
            
            # 4. Update primary book stock (summed up)
            cursor.execute("UPDATE books SET quantity = %s, available_quantity = %s WHERE id = %s", 
                           (total_qty, total_available, primary_id))
            
            # 5. Delete duplicates
            for dup_id in duplicate_ids:
                cursor.execute("DELETE FROM books WHERE id = %s", (dup_id,))
                
            print(f"  -> Merged into ID {primary_id}. New stock: {total_available}/{total_qty}")
        
        db.commit()
        print("\nGlobal cleanup complete. All duplicate books merged.")
        
except Exception as e:
    db.rollback()
    print(f"Error: {e}")
finally:
    db.close()
