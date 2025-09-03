<?php
require_once '../includes/headers.php';
require_once '../includes/database.php';
require_once '../includes/functions.php';

define('BCRYPT_COST', 12);

if ($_SERVER['REQUEST_METHOD'] == 'POST') {
    // Get and sanitize input data
    $data = json_decode(file_get_contents('php://input'), true);
    $name = Functions::sanitize($data['name'] ?? '');
    $email = Functions::sanitize($data['email'] ?? '');
    $password = $data['password'] ?? '';
    $confirm_password = $data['confirm_password'] ?? '';
    $student_id = Functions::sanitize($data['student_id'] ?? '');
    $department = Functions::sanitize($data['department'] ?? '');
    
    // Validate input
    if (empty($name) || empty($email) || empty($password) || empty($confirm_password)) {
        Functions::jsonResponse(false, 'All fields are required');
    }
    
    if (!Functions::isValidEmail($email)) {
        Functions::jsonResponse(false, 'Invalid email format');
    }
    
    if ($password !== $confirm_password) {
        Functions::jsonResponse(false, 'Passwords do not match');
    }
    
    if (strlen($password) < 6) {
        Functions::jsonResponse(false, 'Password must be at least 6 characters long');
    }
    
    try {
        $db = (new Database())->getConnection();
        
        // Check if email already exists
        $checkQuery = "SELECT id FROM users WHERE email = :email";
        $checkStmt = $db->prepare($checkQuery);
        $checkStmt->bindParam(':email', $email);
        $checkStmt->execute();
        
        if ($checkStmt->rowCount() > 0) {
            Functions::jsonResponse(false, 'Email already registered');
        }
        
        // Hash password
        $hashedPassword = password_hash($password, PASSWORD_BCRYPT, ['cost' => BCRYPT_COST]);
        
        // Insert new user
        $query = "INSERT INTO users (name, email, password, student_id, department, role, status, created_at) 
                  VALUES (:name, :email, :password, :student_id, :department, 'student', 'active', NOW())";
        
        $stmt = $db->prepare($query);
        $stmt->bindParam(':name', $name);
        $stmt->bindParam(':email', $email);
        $stmt->bindParam(':password', $hashedPassword);
        $stmt->bindParam(':student_id', $student_id);
        $stmt->bindParam(':department', $department);
        
        if ($stmt->execute()) {
            Functions::jsonResponse(true, 'Registration successful. You can now login.');
        } else {
            Functions::jsonResponse(false, 'Registration failed. Please try again.');
        }
        
    } catch(PDOException $e) {
        Functions::jsonResponse(false, 'Database error: ' . $e->getMessage());
    }
} else {
    Functions::jsonResponse(false, 'Invalid request method');
}
?>