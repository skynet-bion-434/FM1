-- Create database
CREATE DATABASE IF NOT EXISTS findme_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE findme_db;

-- Users table
CREATE TABLE users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    avatar VARCHAR(255) DEFAULT NULL,
    student_id VARCHAR(20) UNIQUE,
    department VARCHAR(100),
    status_message TEXT,
    current_location VARCHAR(255) DEFAULT NULL,
    role ENUM('student', 'faculty', 'admin') DEFAULT 'student',
    status ENUM('active', 'inactive', 'suspended') DEFAULT 'active',
    last_seen TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_email (email),
    INDEX idx_department (department),
    INDEX idx_status (status)
);

-- Locations table
CREATE TABLE locations (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    floor VARCHAR(10) NOT NULL,
    zone VARCHAR(10) NOT NULL,
    building VARCHAR(100),
    capacity INT DEFAULT 0,
    status ENUM('available', 'occupied', 'maintenance') DEFAULT 'available',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_floor_zone (floor, zone),
    INDEX idx_status (status)
);

-- Rooms table
CREATE TABLE rooms (
    id INT PRIMARY KEY AUTO_INCREMENT,
    location_id INT NOT NULL,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    capacity INT NOT NULL,
    room_type ENUM('classroom', 'lab', 'study_room', 'common_area', 'office') DEFAULT 'classroom',
    status ENUM('available', 'occupied', 'reserved', 'maintenance') DEFAULT 'available',
    has_computers BOOLEAN DEFAULT FALSE,
    has_projector BOOLEAN DEFAULT FALSE,
    has_whiteboard BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (location_id) REFERENCES locations(id) ON DELETE CASCADE,
    INDEX idx_location (location_id),
    INDEX idx_status (status),
    INDEX idx_type (room_type)
);

-- Room amenities table
CREATE TABLE room_amenities (
    id INT PRIMARY KEY AUTO_INCREMENT,
    room_id INT NOT NULL,
    feature VARCHAR(100) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE CASCADE,
    UNIQUE KEY unique_amenity (room_id, feature)
);

-- Room occupancy table
CREATE TABLE room_occupancy (
    id INT PRIMARY KEY AUTO_INCREMENT,
    room_id INT NOT NULL,
    user_id INT NOT NULL,
    status ENUM('active', 'left') DEFAULT 'active',
    joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    left_at TIMESTAMP NULL DEFAULT NULL,
    FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_room_status (room_id, status),
    INDEX idx_user_status (user_id, status)
);

-- Friendships table
CREATE TABLE friendships (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user1_id INT NOT NULL,
    user2_id INT NOT NULL,
    status ENUM('pending', 'accepted', 'rejected', 'blocked') DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user1_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (user2_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY unique_friendship (user1_id, user2_id),
    INDEX idx_status (status)
);

-- Memories table (photos and posts)
CREATE TABLE memories (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    location_id INT DEFAULT NULL,
    description TEXT NOT NULL,
    image_path VARCHAR(255) DEFAULT NULL,
    status ENUM('active', 'archived', 'reported') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (location_id) REFERENCES locations(id) ON DELETE SET NULL,
    INDEX idx_user (user_id),
    INDEX idx_location (location_id),
    INDEX idx_created (created_at)
);

-- Memory likes table
CREATE TABLE memory_likes (
    id INT PRIMARY KEY AUTO_INCREMENT,
    memory_id INT NOT NULL,
    user_id INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (memory_id) REFERENCES memories(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY unique_like (memory_id, user_id)
);

-- Memory comments table
CREATE TABLE memory_comments (
    id INT PRIMARY KEY AUTO_INCREMENT,
    memory_id INT NOT NULL,
    user_id INT NOT NULL,
    comment TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (memory_id) REFERENCES memories(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_memory (memory_id)
);

-- Search history table
CREATE TABLE search_history (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    query VARCHAR(255) NOT NULL,
    results_count INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_query (user_id, query),
    INDEX idx_created (created_at)
);

-- Notifications table
CREATE TABLE notifications (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    type ENUM('friend_request', 'friend_accept', 'location_update', 'memory_comment', 'memory_like', 'system') DEFAULT 'system',
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    related_id INT DEFAULT NULL,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_read (user_id, is_read),
    INDEX idx_created (created_at)
);

-- Insert sample data

-- Insert sample users
INSERT INTO users (name, email, password, student_id, department, role, status_message) VALUES
('John Doe', 'student@university.edu', '$2y$12$r6o7V8S9A0B1C2D3E4F5G.H/IJ/KL/MN/OP/Q/R/S/T/U/V/W/X/Y/Z/a/b', 'STU2023001', 'Computer Science', 'student', 'Currently studying for exams!'),
('Professor Smith', 'professor@university.edu', '$2y$12$r6o7V8S9A0B1C2D3E4F5G.H/IJ/KL/MN/OP/Q/R/S/T/U/V/W/X/Y/Z/a/b', 'FAC2023001', 'Computer Science', 'faculty', 'Available for consultations'),
('Sarah Johnson', 'sarah@university.edu', '$2y$12$r6o7V8S9A0B1C2D3E4F5G.H/IJ/KL/MN/OP/Q/R/S/T/U/V/W/X/Y/Z/a/b', 'STU2023002', 'Electrical Engineering', 'student', 'Working on my project'),
('Mike Rodriguez', 'mike@university.edu', '$2y$12$r6o7V8S9A0B1C2D3E4F5G.H/IJ/KL/MN/OP/Q/R/S/T/U/V/W/X/Y/Z/a/b', 'STU2023003', 'Business Administration', 'student', 'Looking for study partners'),
('Emily Parker', 'emily@university.edu', '$2y$12$r6o7V8S9A0B1C2D3E4F5G.H/IJ/KL/MN/OP/Q/R/S/T/U/V/W/X/Y/Z/a/b', 'STU2023004', 'Mathematics', 'student', 'Available for group study'),
('Admin User', 'admin@university.edu', '$2y$12$r6o7V8S9A0B1C2D3E4F5G.H/IJ/KL/MN/OP/Q/R/S/T/U/V/W/X/Y/Z/a/b', NULL, NULL, 'admin', 'System Administrator');

-- Insert sample locations
INSERT INTO locations (name, description, floor, zone, building, capacity, status) VALUES
('Main Library', 'Central library with study spaces and computer labs', '1', 'A', 'Library Building', 500, 'available'),
('Computer Lab Wing', 'Technology center with computer labs and printers', '2', 'B', 'Technology Building', 300, 'available'),
('Study Commons', 'Open study areas with comfortable seating', '3', 'C', 'Student Union', 200, 'available'),
('Science Labs', 'Laboratories for science departments', '4', 'D', 'Science Building', 150, 'available'),
('Quiet Study Area', 'Silent study zones for focused work', '5', 'E', 'Library Building', 100, 'available'),
('Group Study Rooms', 'Bookable rooms for group collaboration', '6', 'F', 'Library Building', 50, 'available');

-- Insert sample rooms
INSERT INTO rooms (location_id, name, description, capacity, room_type, status, has_computers, has_projector, has_whiteboard) VALUES
(1, 'Library Study Room 4B02', 'Quiet study room with whiteboard and large table', 8, 'study_room', 'available', FALSE, FALSE, TRUE),
(2, 'Computer Lab 6A12', 'Computer lab with 30 stations and high-speed internet', 30, 'lab', 'available', TRUE, TRUE, TRUE),
(3, 'Cafe Lounge Level 3', 'Comfortable seating area with refreshments available', 40, 'common_area', 'available', FALSE, FALSE, FALSE),
(4, 'Chemistry Lab 2C08', 'Chemistry laboratory with safety equipment', 20, 'lab', 'available', FALSE, TRUE, TRUE),
(5, 'Silent Study Area 5D03', 'Absolute silence required in this area', 25, 'study_room', 'available', FALSE, FALSE, FALSE),
(6, 'Group Room 6F15', 'Bookable room for group projects', 12, 'study_room', 'available', TRUE, TRUE, TRUE);

-- Insert room amenities
INSERT INTO room_amenities (room_id, feature) VALUES
(1, 'WiFi'), (1, 'Power Outlets'), (1, 'Whiteboard'), (1, 'Natural Lighting'),
(2, 'WiFi'), (2, 'Power Outlets'), (2, 'Computers'), (2, 'Printers'), (2, 'Projector'),
(3, 'WiFi'), (3, 'Power Outlets'), (3, 'Refreshments'), (3, 'Comfortable Seating'),
(4, 'WiFi'), (4, 'Power Outlets'), (4, 'Lab Equipment'), (4, 'Safety Gear'),
(5, 'WiFi'), (5, 'Power Outlets'), (5, 'Silent Environment'),
(6, 'WiFi'), (6, 'Power Outlets'), (6, 'Computers'), (6, 'Projector'), (6, 'Whiteboard');

-- Insert sample friendships
INSERT INTO friendships (user1_id, user2_id, status, created_at) VALUES
(1, 3, 'accepted', NOW()),
(1, 4, 'accepted', NOW()),
(1, 5, 'accepted', NOW()),
(3, 4, 'accepted', NOW()),
(3, 5, 'pending', NOW());

-- Insert sample memories
INSERT INTO memories (user_id, location_id, description, image_path, created_at) VALUES
(1, 2, 'Perfect study spot with great natural lighting and plenty of power outlets!', 'memory1.jpg', NOW()),
(3, 1, 'Quiet group study room with whiteboard and large table. Great for team projects!', 'memory2.jpg', NOW()),
(4, 3, 'Best coffee on campus! Comfortable seating and fast WiFi. Perfect for breaks between classes.', 'memory3.jpg', NOW()),
(5, 5, '24/7 access study area with comfortable chairs and plenty of natural light during the day.', 'memory4.jpg', NOW());

-- Insert sample room occupancy
INSERT INTO room_occupancy (room_id, user_id, status, joined_at) VALUES
(2, 1, 'active', NOW()),
(1, 3, 'active', NOW()),
(3, 4, 'active', NOW()),
(5, 5, 'active', NOW());

-- Update users with current locations
UPDATE users u
JOIN room_occupancy ro ON u.id = ro.user_id
JOIN rooms r ON ro.room_id = r.id
JOIN locations l ON r.location_id = l.id
SET u.current_location = CONCAT(l.name, ' - ', r.name)
WHERE ro.status = 'active';

-- Insert sample memory likes
INSERT INTO memory_likes (memory_id, user_id) VALUES
(1, 3), (1, 4), (1, 5),
(2, 1), (2, 4), (2, 5),
(3, 1), (3, 3), (3, 5),
(4, 1), (4, 3), (4, 4);

-- Insert sample notifications
INSERT INTO notifications (user_id, type, title, message, related_id) VALUES
(1, 'friend_accept', 'Friend Request Accepted', 'Sarah Johnson accepted your friend request', 3),
(1, 'memory_like', 'New Like', 'Mike Rodriguez liked your memory', 1),
(3, 'friend_request', 'New Friend Request', 'Emily Parker sent you a friend request', 5);