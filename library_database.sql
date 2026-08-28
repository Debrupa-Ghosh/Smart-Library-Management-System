CREATE DATABASE IF NOT EXISTS smart_library;
USE smart_library;
SELECT * FROM books;
SELECT issue_date FROM issued_books;
DESC users;
-- ========================
-- USERS TABLE
-- ========================
ALTER TABLE issued_books
ADD COLUMN actual_return_date DATE NULL;
CREATE TABLE wishlist (
id INT AUTO_INCREMENT PRIMARY KEY,
user_id INT,
book_id INT,
created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
UPDATE books
SET available_quantity = 0
WHERE id IN (
SELECT book_id
FROM issued_books
WHERE status = 'issued'
);
INSERT INTO issued_books (user_id, book_id, issue_date, return_date, status) 
VALUES 
-- 🟥 OVERDUE & FINE (Return date periye geche)
-- Book 2 (Python): 10 din overdue (Fine = ₹20)
(52, 2, DATE_SUB(CURDATE(), INTERVAL 24 DAY), DATE_SUB(CURDATE(), INTERVAL 10 DAY), 'issued'),
-- Book 10 (OS): 5 din overdue (Fine = ₹10)
(52, 10, DATE_SUB(CURDATE(), INTERVAL 19 DAY), DATE_SUB(CURDATE(), INTERVAL 5 DAY), 'issued'),

-- 🟨 PENDING ALERTS (Agamikal ba aaj return korte hobe)
-- Book 18 (HTML): Return date Agamikal
(52, 18, DATE_SUB(CURDATE(), INTERVAL 13 DAY), DATE_ADD(CURDATE(), INTERVAL 1 DAY), 'issued'),
-- Book 25 (Django): Return date Aaj
(52, 25, DATE_SUB(CURDATE(), INTERVAL 14 DAY), CURDATE(), 'issued'),

-- 🟩 NORMAL ISSUED (Ekhono onek din baki)
-- Book 49 (System Design): Aaj issue koreche
(52, 49, CURDATE(), DATE_ADD(CURDATE(), INTERVAL 14 DAY), 'issued'),
-- Book 42 (Neural Networks): 2 din aage issue koreche
(52, 42, DATE_SUB(CURDATE(), INTERVAL 2 DAY), DATE_ADD(CURDATE(), INTERVAL 12 DAY), 'issued'),
-- Book 5 (Advanced Data Structures): 5 din aage issue koreche
(52, 5, DATE_SUB(CURDATE(), INTERVAL 5 DAY), DATE_ADD(CURDATE(), INTERVAL 9 DAY), 'issued'),

-- ⬜ RETURNED BOOKS (History - ML Recommendation er jonno kaj lagbe)
-- Book 1 (C Programming)
(52, 1, DATE_SUB(CURDATE(), INTERVAL 40 DAY), DATE_SUB(CURDATE(), INTERVAL 25 DAY), 'returned'),
-- Book 20 (React Development)
(52, 20, DATE_SUB(CURDATE(), INTERVAL 35 DAY), DATE_SUB(CURDATE(), INTERVAL 20 DAY), 'returned'),
-- Book 8 (DBMS)
(52, 8, DATE_SUB(CURDATE(), INTERVAL 30 DAY), DATE_SUB(CURDATE(), INTERVAL 15 DAY), 'returned');

SELECT COUNT(*) FROM issued_books WHERE status='issued' AND user_id=52;
SELECT * 
FROM issued_books;
SELECT * 
FROM issued_books
WHERE status = 'issued';
SELECT COUNT(*) 
FROM issued_books
WHERE status = 'issued';
UPDATE books
SET image_url = CONCAT('/static/images/', id, '.jpg');
ALTER TABLE books ADD COLUMN image_url VARCHAR(255);
ALTER TABLE books DROP COLUMN image;

CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('student','admin') DEFAULT 'student',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
SELECT * fROM users;
SELECT * FROM issued_books;
INSERT INTO issued_books
(id, id, issue_date, return_date, actual_return_date, fine, status)
VALUES
(52, 101, '2026-04-01', '2026-04-05', NULL, 0, 'Issued');
-- ========================
-- CATEGORIES TABLE
-- ========================

CREATE TABLE categories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) UNIQUE NOT NULL
);


-- ========================
-- BOOKS TABLE
-- ========================

CREATE TABLE books (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    author VARCHAR(150) NOT NULL,
    category_id INT,
    description TEXT,
    image VARCHAR(255),
    availability BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (category_id)
    REFERENCES categories(id)
    ON DELETE SET NULL
);


-- ========================
-- ISSUED BOOKS TABLE
-- ========================

CREATE TABLE issued_books (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    book_id INT NOT NULL,
    issue_date DATE DEFAULT (CURRENT_DATE),
    return_date DATE,
    fine INT DEFAULT 0,

    FOREIGN KEY (user_id)
    REFERENCES users(id)
    ON DELETE CASCADE,

    FOREIGN KEY (book_id)
    REFERENCES books(id)
    ON DELETE CASCADE
);

-- Sample issued books for the last 7 days
INSERT INTO issued_books (book_id, user_id, issue_date, return_date, status)
VALUES
(1, 2, CURDATE() - INTERVAL 6 DAY, CURDATE() + INTERVAL 1 DAY, 'issued'),
(2, 3, CURDATE() - INTERVAL 5 DAY, CURDATE() + INTERVAL 2 DAY, 'issued'),
(3, 4, CURDATE() - INTERVAL 3 DAY, CURDATE() + INTERVAL 4 DAY, 'issued'),
(1, 5, CURDATE() - INTERVAL 2 DAY, CURDATE() + INTERVAL 5 DAY, 'issued'),
(2, 6, CURDATE() - INTERVAL 1 DAY, CURDATE() + INTERVAL 6 DAY, 'issued');

INSERT INTO issued_books (book_id, user_id, issue_date, return_date, status)
VALUES
(1, 2, CURDATE() - INTERVAL 6 DAY, CURDATE() + INTERVAL 1 DAY, 'issued'),
(2, 3, CURDATE() - INTERVAL 5 DAY, CURDATE() + INTERVAL 2 DAY, 'issued'),
(3, 4, CURDATE() - INTERVAL 4 DAY, CURDATE() + INTERVAL 3 DAY, 'issued'),
(1, 5, CURDATE() - INTERVAL 3 DAY, CURDATE() + INTERVAL 4 DAY, 'issued'),
(2, 6, CURDATE() - INTERVAL 2 DAY, CURDATE() + INTERVAL 5 DAY, 'issued'),
(3, 7, CURDATE() - INTERVAL 1 DAY, CURDATE() + INTERVAL 6 DAY, 'issued'),
(1, 8, CURDATE(), CURDATE() + INTERVAL 7 DAY, 'issued');
ALTER TABLE issued_books
ADD COLUMN status VARCHAR(20) DEFAULT 'issued';

SET SQL_SAFE_UPDATES = 0;
-- Mark books as returned if return_date has passed
UPDATE issued_books
SET status = 'returned'
WHERE return_date < CURDATE();

-- Make sure others remain issued
UPDATE issued_books
SET status = 'issued'
WHERE status IS NULL;

SELECT * FROM issued_books;
INSERT INTO categories (name) VALUES
('Programming'),
('Data Structures'),
('Algorithms'),
('Database'),
('Operating Systems'),
('Computer Networks'),
('Artificial Intelligence'),
('Machine Learning'),
('Web Development'),
('Software Engineering');

ALTER TABLE issued_books
ADD COLUMN status VARCHAR(20) DEFAULT 'issued';

INSERT INTO users (name, email, password, role) VALUES
('Amit Sharma','amit1@gmail.com','1234','student'),
('Rahul Verma','rahul2@gmail.com','1234','student'),
('Priya Singh','priya3@gmail.com','1234','student'),
('Sneha Gupta','sneha4@gmail.com','1234','student'),
('Rohit Das','rohit5@gmail.com','1234','student'),
('Anjali Roy','anjali6@gmail.com','1234','student'),
('Arjun Mehta','arjun7@gmail.com','1234','student'),
('Neha Kapoor','neha8@gmail.com','1234','student'),
('Karan Patel','karan9@gmail.com','1234','student'),
('Pooja Nair','pooja10@gmail.com','1234','student'),
('Vikas Yadav','vikas11@gmail.com','1234','student'),
('Riya Chatterjee','riya12@gmail.com','1234','student'),
('Sourav Ghosh','sourav13@gmail.com','1234','student'),
('Tanvi Jain','tanvi14@gmail.com','1234','student'),
('Aditya Mishra','aditya15@gmail.com','1234','student'),
('Nikita Sharma','nikita16@gmail.com','1234','student'),
('Manish Kumar','manish17@gmail.com','1234','student'),
('Shreya Sen','shreya18@gmail.com','1234','student'),
('Deepak Singh','deepak19@gmail.com','1234','student'),
('Ayesha Khan','ayesha20@gmail.com','1234','student'),
('Rakesh Gupta','rakesh21@gmail.com','1234','student'),
('Simran Kaur','simran22@gmail.com','1234','student'),
('Harsh Agarwal','harsh23@gmail.com','1234','student'),
('Kavita Iyer','kavita24@gmail.com','1234','student'),
('Varun Malhotra','varun25@gmail.com','1234','student'),
('Nitin Saxena','nitin26@gmail.com','1234','student'),
('Megha Joshi','megha27@gmail.com','1234','student'),
('Ajay Pandey','ajay28@gmail.com','1234','student'),
('Sunita Reddy','sunita29@gmail.com','1234','student'),
('Vivek Bansal','vivek30@gmail.com','1234','student'),
('Pankaj Tiwari','pankaj31@gmail.com','1234','student'),
('Komal Shah','komal32@gmail.com','1234','student'),
('Sandeep Arora','sandeep33@gmail.com','1234','student'),
('Ritu Agarwal','ritu34@gmail.com','1234','student'),
('Mohit Jain','mohit35@gmail.com','1234','student'),
('Payal Kapoor','payal36@gmail.com','1234','student'),
('Ankit Verma','ankit37@gmail.com','1234','student'),
('Seema Nair','seema38@gmail.com','1234','student'),
('Rajiv Mehta','rajiv39@gmail.com','1234','student'),
('Divya Singh','divya40@gmail.com','1234','student'),
('Gaurav Sharma','gaurav41@gmail.com','1234','student'),
('Tanya Das','tanya42@gmail.com','1234','student'),
('Prakash Roy','prakash43@gmail.com','1234','student'),
('Rohini Sen','rohini44@gmail.com','1234','student'),
('Alok Mishra','alok45@gmail.com','1234','student'),
('Swati Kapoor','swati46@gmail.com','1234','student'),
('Yash Gupta','yash47@gmail.com','1234','student'),
('Isha Verma','isha48@gmail.com','1234','student'),
('Tarun Sharma','tarun49@gmail.com','1234','student'),
('Nisha Singh','nisha50@gmail.com','1234','student');


INSERT INTO books (title, author, category_id, availability) VALUES
('C Programming Basics','Dennis Ritchie',1,TRUE),
('Python Programming','Guido van Rossum',1,TRUE),
('Java Fundamentals','James Gosling',1,TRUE),
('Data Structures in C','Mark Allen Weiss',2,TRUE),
('Advanced Data Structures','Peter Brass',2,TRUE),
('Algorithm Design','Jon Kleinberg',3,TRUE),
('Introduction to Algorithms','Thomas Cormen',3,TRUE),
('DBMS Concepts','Silberschatz',4,TRUE),
('SQL Fundamentals','Ben Forta',4,TRUE),
('Operating System Concepts','Silberschatz',5,TRUE),
('Linux Administration','Wale Soyinka',5,TRUE),
('Computer Networks','Andrew Tanenbaum',6,TRUE),
('Data Communication','Behrouz Forouzan',6,TRUE),
('Artificial Intelligence','Stuart Russell',7,TRUE),
('AI Modern Approach','Peter Norvig',7,TRUE),
('Machine Learning Basics','Tom Mitchell',8,TRUE),
('Deep Learning','Ian Goodfellow',8,TRUE),
('HTML & CSS','Jon Duckett',9,TRUE),
('JavaScript Guide','David Flanagan',9,TRUE),
('React Development','Maximilian Schwarzmuller',9,TRUE),
('Software Engineering','Ian Sommerville',10,TRUE),
('Clean Code','Robert Martin',10,TRUE),
('Design Patterns','Erich Gamma',10,TRUE),
('Flask Web Dev','Miguel Grinberg',9,TRUE),
('Django for Beginners','William Vincent',9,TRUE),
('Python Data Science','Jake VanderPlas',8,TRUE),
('R Programming','Hadley Wickham',8,TRUE),
('Cloud Computing','Rajkumar Buyya',10,TRUE),
('Cyber Security Basics','William Stallings',6,TRUE),
('Ethical Hacking','Kevin Mitnick',6,TRUE),
('Compiler Design','Aho Ullman',3,TRUE),
('Theory of Computation','Sipser',3,TRUE),
('Big Data Analytics','Seema Acharya',8,TRUE),
('Blockchain Basics','Daniel Drescher',10,TRUE),
('IoT Fundamentals','David Hanes',10,TRUE),
('Microprocessors','Ramesh Gaonkar',5,TRUE),
('Embedded Systems','Frank Vahid',5,TRUE),
('Computer Graphics','Donald Hearn',10,TRUE),
('Digital Logic Design','Morris Mano',2,TRUE),
('Discrete Mathematics','Kenneth Rosen',2,TRUE),
('Network Security','William Stallings',6,TRUE),
('Artificial Neural Networks','Bishop',7,TRUE),
('Pattern Recognition','Sergios Theodoridis',7,TRUE),
('Natural Language Processing','Daniel Jurafsky',7,TRUE),
('Reinforcement Learning','Richard Sutton',8,TRUE),
('Advanced Python','Luciano Ramalho',1,TRUE),
('Kubernetes Basics','Nigel Poulton',10,TRUE),
('Docker Essentials','Sean Kane',10,TRUE),
('System Design','Alex Xu',10,TRUE),
('Software Testing','Ron Patton',10,TRUE);

ALTER TABLE books
ADD COLUMN available_quantity INT DEFAULT 0;
ALTER TABLE books
ADD COLUMN total_quantity INT DEFAULT 1;

UPDATE books b
SET available_quantity = b.total_quantity - (
    SELECT COUNT(*) 
    FROM issued_books ib 
    WHERE ib.book_id = b.id AND ib.status='issued'
);

SELECT * FROM books;
INSERT INTO issued_books (user_id, book_id, issue_date, return_date, fine) VALUES
(11,2,'2026-02-01','2026-02-20',15),
(12,6,'2026-02-03','2026-02-22',10),
(13,9,'2026-02-05','2026-02-25',20),
(14,14,'2026-02-07','2026-02-27',15),
(15,18,'2026-02-09','2026-02-28',5),
(16,22,'2026-02-10','2026-03-01',10),
(17,27,'2026-02-12','2026-03-03',25),
(18,31,'2026-02-14','2026-03-05',15),
(19,35,'2026-02-16','2026-03-07',30),
(20,40,'2026-02-18','2026-03-08',10),

(21,4,'2026-01-10','2026-01-28',20),
(22,11,'2026-01-12','2026-01-30',15),
(23,16,'2026-01-15','2026-02-02',10),
(24,21,'2026-01-18','2026-02-05',25),
(25,26,'2026-01-20','2026-02-07',15),
(26,33,'2026-01-22','2026-02-10',20),
(27,38,'2026-01-25','2026-02-12',10),
(28,41,'2026-01-27','2026-02-15',15),
(29,45,'2026-01-29','2026-02-18',30),
(30,48,'2026-02-02','2026-02-20',20);

INSERT INTO issued_books (book_id, user_id, issue_date, return_date, status)
VALUES
(1,2,'2026-03-24','2026-03-30','issued'),
(2,3,'2026-03-24','2026-03-30','issued'),
(3,4,'2026-03-25','2026-03-30','issued'),
(4,5,'2026-03-25','2026-03-30','issued'),
(5,2,'2026-03-26','2026-03-30','issued'),
(6,3,'2026-03-27','2026-03-30','issued'),
(7,4,'2026-03-28','2026-03-30','issued'),
(8,5,'2026-03-29','2026-03-30','issued'),
(9,2,'2026-03-30','2026-04-05','issued');

SELECT DATE(issue_date), COUNT(*)
FROM issued_books
WHERE issue_date >= CURDATE() - INTERVAL 6 DAY
GROUP BY DATE(issue_date)
ORDER BY DATE(issue_date);

INSERT INTO issued_books (book_id, user_id, issue_date, return_date, status)
VALUES
(2,3,'2026-04-02','2026-04-10','issued'),
(3,4,'2026-04-02','2026-04-10','issued'),

(4,5,'2026-04-04','2026-04-10','issued'),

(5,2,'2026-04-06','2026-04-10','issued'),
(6,3,'2026-04-06','2026-04-10','issued'),

(7,4,'2026-04-08','2026-04-10','issued'),
(8,5,'2026-04-08','2026-04-10','issued');

SELECT DATE(issue_date), COUNT(*)
FROM issued_books
WHERE issue_date >= CURDATE() - INTERVAL 6 DAY
GROUP BY DATE(issue_date)
ORDER BY DATE(issue_date);

DELETE FROM issued_books
WHERE issue_date BETWEEN '2026-04-02' AND '2026-04-08';