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

if ($_SERVER['REQUEST_METHOD'] == 'GET') {
    // Get user profile
    $profile_user_id = $_GET['user_id'] ?? $user_id;
    
    $query = "SELECT id, name, email, avatar, student_id, department, status_message, 
                     current_location, last_seen, created_at
              FROM users 
              WHERE id = :user_id AND status = 'active'";
    
    $stmt = $db->prepare($query);
    $stmt->bindParam(':user_id', $profile_user_id);
    $stmt->execute();
    
    $profile = $stmt->fetch();
    
    if ($profile) {
        // Get user stats
        $statsQuery = "SELECT 
                      (SELECT COUNT(*) FROM memories WHERE user_id = :user_id) as memory_count,
                      (SELECT COUNT(*) FROM friendships WHERE (user1_id = :user_id OR user2_id = :user_id) AND status = 'accepted') as friend_count,
                      (SELECT COUNT(*) FROM room_occupancy WHERE user_id = :user_id AND status = 'active') as current_location_shared";
        
        $statsStmt = $db->prepare($statsQuery);
        $statsStmt->bindParam(':user_id', $profile_user_id);
        $statsStmt->execute();
        
        $stats = $statsStmt->fetch();
        $profile['stats'] = $stats;
        
        Functions::jsonResponse(true, 'Profile retrieved', $profile);
    } else {
        Functions::jsonResponse(false, 'User not found');
    }
    
} elseif ($_SERVER['REQUEST_METHOD'] == 'PUT') {
    // Update user profile
    $data = json_decode(file_get_contents('php://input'), true);
    
    $updatableFields = ['name', 'student_id', 'department', 'status_message'];
    $updateData = [];
    $params = [':user_id' => $user_id];
    
    foreach ($updatableFields as $field) {
        if (isset($data[$field])) {
            $updateData[] = "$field = :$field";
            $params[":$field"] = Functions::sanitize($data[$field]);
        }
    }
    
    // Handle avatar upload if present
    if (!empty($_FILES['avatar'])) {
        $uploadResult = Functions::handleFileUpload($_FILES['avatar'], 'avatar');
        if ($uploadResult['success']) {
            $updateData[] = "avatar = :avatar";
            $params[':avatar'] = $uploadResult['filename'];
        }
    }
    
    if (empty($updateData)) {
        Functions::jsonResponse(false, 'No data to update');
    }
    
    $query = "UPDATE users SET " . implode(', ', $updateData) . " WHERE id = :user_id";
    $stmt = $db->prepare($query);
    
    if ($stmt->execute($params)) {
        // Update session data if name or avatar changed
        if (isset($data['name'])) {
            $_SESSION['user_name'] = $data['name'];
        }
        if (isset($params[':avatar'])) {
            $_SESSION['user_avatar'] = $params[':avatar'];
        }
        
        Functions::jsonResponse(true, 'Profile updated successfully');
    } else {
        Functions::jsonResponse(false, 'Failed to update profile');
    }
}
?>