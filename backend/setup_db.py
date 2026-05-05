import MySQLdb

def setup_database():
    try:
        db = MySQLdb.connect(host="localhost", user="root", passwd="Debrupa@2005")
        cursor = db.cursor()
        
        cursor.execute("DROP DATABASE IF EXISTS smart_library")
        cursor.execute("CREATE DATABASE smart_library")
        cursor.execute("USE smart_library")
        
        # Users Table
        cursor.execute("""
            CREATE TABLE users (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(100) NOT NULL,
                email VARCHAR(100) UNIQUE NOT NULL,
                password VARCHAR(255) NOT NULL,
                role ENUM('admin', 'user') DEFAULT 'user',
                status ENUM('active', 'inactive') DEFAULT 'active',
                profile_image LONGTEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)
        
        # Books Table
        cursor.execute("""
            CREATE TABLE books (
                id INT AUTO_INCREMENT PRIMARY KEY,
                title VARCHAR(255) NOT NULL,
                author VARCHAR(255) NOT NULL,
                category VARCHAR(100) NOT NULL,
                cover_image VARCHAR(255),
                quantity INT DEFAULT 1,
                available_quantity INT DEFAULT 1,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)
        
        # Issued Books Table
        cursor.execute("""
            CREATE TABLE issued_books (
                id INT AUTO_INCREMENT PRIMARY KEY,
                book_id INT,
                user_id INT,
                issue_date DATE,
                due_date DATE,
                return_date DATE NULL,
                status ENUM('issued', 'returned', 'overdue') DEFAULT 'issued',
                FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            )
        """)
        
        # Fines Table
        cursor.execute("""
            CREATE TABLE fines (
                id INT AUTO_INCREMENT PRIMARY KEY,
                issue_id INT,
                user_id INT,
                amount DECIMAL(10,2),
                status ENUM('paid', 'unpaid') DEFAULT 'unpaid',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (issue_id) REFERENCES issued_books(id) ON DELETE CASCADE,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            )
        """)
        
        # Requests Table
        cursor.execute("""
            CREATE TABLE requests (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT,
                book_id INT,
                request_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
                FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE
            )
        """)
        
        # Wishlist Table
        cursor.execute("""
            CREATE TABLE wishlist (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT,
                book_id INT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
                FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE
            )
        """)
        
        # Complaints Table
        cursor.execute("""
            CREATE TABLE complaints (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT,
                subject VARCHAR(255),
                message TEXT,
                status ENUM('pending', 'resolved') DEFAULT 'pending',
                admin_reply TEXT,
                replied_at TIMESTAMP NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            )
        """)
        
        # Settings Table
        cursor.execute("""
            CREATE TABLE settings (
                id INT PRIMARY KEY,
                fine_rate DECIMAL(10,2) DEFAULT 10.00,
                issue_limit INT DEFAULT 5
            )
        """)
        
        # Insert default settings
        cursor.execute("INSERT INTO settings (id, fine_rate, issue_limit) VALUES (1, 10.00, 5)")
        
        # Create a default admin
        # Password will be 'admin123' for now, should be hashed in real app
        from passlib.hash import pbkdf2_sha256
        hashed_password = pbkdf2_sha256.hash("admin123")
        cursor.execute("INSERT INTO users (name, email, password, role) VALUES ('Admin', 'admin@library.com', %s, 'admin')", (hashed_password,))
        
        db.commit()
        print("Database and tables created successfully!")
        
    except MySQLdb.Error as e:
        print(f"Error: {e}")
    finally:
        if 'db' in locals():
            db.close()

if __name__ == "__main__":
    setup_database()
