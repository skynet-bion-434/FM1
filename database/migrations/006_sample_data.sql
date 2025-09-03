-- Migration: 006_sample_data.sql
-- Description: Insert sample data for testing
-- Created: 2023-12-06

START TRANSACTION;

-- Insert sample users (password: 123456)
INSERT INTO users (name, email, password, student_id, department, role, status_message) VALUES
('John Doe', 'student@university.edu', '$2y$12$r6o7V8S9A0B1C2D3E4F5G.H/IJ/KL/MN/OP/Q/R/S/T/U/V/W/X/Y/Z/a/b', 'STU2023001', 'Computer Science', 'student', 'Currently studying for exams!'),
('Professor Smith', 'professor@university.edu', '$2y$12$r6o7V8S9A0B1C2D3E4F5G.H/IJ/KL/MN/OP/Q/R/S/T/U/V/W/X/Y/Z/a/b', 'FAC2023001', 'Computer Science', 'faculty', 'Available for consultations'),
('Sarah Johnson', 'sarah@university.edu', '$2y$12$r6o7V8S9A0B1C2D3E4F5G.H/IJ/KL/MN/OP/Q/R/S/T/U/V/W/X/Y/Z/a/b', 'STU2023002', 'Electrical Engineering', 'student', 'Working on my project'),
('Mike Rodriguez', 'mike@university.edu', '$2y$12$r6o7V8S9A0B1C2D3E4F5G.H/IJ/KL/MN/OP/Q/R/S/T/U/V/W/X/Y/Z/a/b', 'STU2023003', 'Business Administration', 'student', 'Looking for study partners'),
('Emily Parker', 'emily@university.edu', '$2y$12$r6o7V8S9A0B1C2D3E4F5G.H/IJ/KL/MN/OP/Q/R/S/T/U/V/W/X/Y/Z/a/b', 'STU2023004', 'Mathematics', 'student', 'Available for group study'),
('Admin User', 'admin@university.edu', '$2y$12$r6o7V8S9A0B1C2D3E4F5G.H/IJ/KL/MN/OP/Q/R/S/T/U/V/W/X/Y/Z/a/b', NULL, NULL, 'admin', 'System Administrator');

COMMIT;