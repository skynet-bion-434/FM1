-- Migration: 002_rooms_amenities.sql
-- Description: Add rooms and amenities tables
-- Created: 2023-12-02

START TRANSACTION;

-- Rooms table
CREATE TABLE IF NOT EXISTS rooms (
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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Room amenities table
CREATE TABLE IF NOT EXISTS room_amenities (
    id INT PRIMARY KEY AUTO_INCREMENT,
    room_id INT NOT NULL,
    feature VARCHAR(100) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE CASCADE,
    UNIQUE KEY unique_amenity (room_id, feature)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

COMMIT;