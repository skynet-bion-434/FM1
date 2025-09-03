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
    // Get friends list
    $query = "SELECT u.id, u.name, u.email, u.avatar, u.status, u.current_location, 
                     f.status as friendship_status, f.created_at as friends_since
              FROM friendships f
              INNER JOIN users u ON (f.user1_id = u.id OR f.user2_id = u.id) 
              WHERE (f.user1_id = :user_id OR f.user2_id = :user_id) 
              AND u.id != :user_id
              AND f.status = 'accepted'";
    
    $stmt = $db->prepare($query);
    $stmt->bindParam(':user_id', $user_id);
    $stmt->execute();
    
    $friends = $stmt->fetchAll();
    Functions::jsonResponse(true, 'Friends list retrieved', $friends);
    
} elseif ($_SERVER['REQUEST_METHOD'] == 'POST') {
    // Add friend or respond to request
    $data = json_decode(file_get_contents('php://input'), true);
    $friend_id = Functions::sanitize($data['friend_id'] ?? '');
    $action = Functions::sanitize($data['action'] ?? '');
    
    if (empty($friend_id)) {
        Functions::jsonResponse(false, 'Friend ID is required');
    }
    
    if ($action == 'add') {
        // Send friend request
        $query = "INSERT INTO friendships (user1_id, user2_id, status) 
                  VALUES (:user1_id, :user2_id, 'pending')";
        $stmt = $db->prepare($query);
        $stmt->bindParam(':user1_id', $user_id);
        $stmt->bindParam(':user2_id', $friend_id);
        
        if ($stmt->execute()) {
            Functions::jsonResponse(true, 'Friend request sent');
        } else {
            Functions::jsonResponse(false, 'Failed to send friend request');
        }
    } elseif ($action == 'accept') {
        // Accept friend request
        $query = "UPDATE friendships SET status = 'accepted' 
                  WHERE user2_id = :user_id AND user1_id = :friend_id AND status = 'pending'";
        $stmt = $db->prepare($query);
        $stmt->bindParam(':user_id', $user_id);
        $stmt->bindParam(':friend_id', $friend_id);
        
        if ($stmt->execute() && $stmt->rowCount() > 0) {
            Functions::jsonResponse(true, 'Friend request accepted');
        } else {
            Functions::jsonResponse(false, 'Failed to accept friend request');
        }
    } else {
        Functions::jsonResponse(false, 'Invalid action');
    }
}
?>