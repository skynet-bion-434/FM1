<?php
require_once '../includes/headers.php';
require_once '../includes/auth.php';
require_once '../includes/database.php';

$auth = new Auth();
if (!$auth->checkAuth()) {
    Functions::jsonResponse(false, 'Authentication required');
}

$user_id = $_SESSION['user_id'];
$db = (new Database())->getConnection();

if ($_SERVER['REQUEST_METHOD'] == 'POST') {
    $data = json_decode(file_get_contents('php://input'), true);
    
    $allowedFields = ['name', 'student_id', 'department', 'status_message'];
    $updateData = [];
    $params = [':user_id' => $user_id];
    
    foreach ($allowedFields as $field) {
        if (isset($data[$field])) {
            $updateData[] = "$field = :$field";
            $params[":$field"] = Functions::sanitize($data[$field]);
        }
    }
    
    if (empty($updateData)) {
        Functions::jsonResponse(false, 'No data to update');
    }
    
    $query = "UPDATE users SET " . implode(', ', $updateData) . " WHERE id = :user_id";
    $stmt = $db->prepare($query);
    
    if ($stmt->execute($params)) {
        // Update session data if name changed
        if (isset($data['name'])) {
            $_SESSION['user_name'] = $data['name'];
        }
        
        Functions::jsonResponse(true, 'Profile updated successfully');
    } else {
        Functions::jsonResponse(false, 'Failed to update profile');
    }
} else {
    Functions::jsonResponse(false, 'Invalid request method');
}
?>