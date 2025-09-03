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
    // Get room details
    $room_id = $_GET['id'] ?? null;
    
    if (!$room_id) {
        Functions::jsonResponse(false, 'Room ID is required');
    }
    
    $query = "SELECT r.*, l.name as location_name, l.floor, l.zone,
                     (SELECT COUNT(*) FROM room_occupancy WHERE room_id = r.id AND status = 'active') as current_occupancy,
                     GROUP_CONCAT(DISTINCT a.feature) as amenities
              FROM rooms r
              INNER JOIN locations l ON r.location_id = l.id
              LEFT JOIN room_amenities a ON r.id = a.room_id
              WHERE r.id = :room_id
              GROUP BY r.id";
    
    $stmt = $db->prepare($query);
    $stmt->bindParam(':room_id', $room_id);
    $stmt->execute();
    
    $room = $stmt->fetch();
    
    if ($room) {
        // Parse amenities
        $room['amenities'] = $room['amenities'] ? explode(',', $room['amenities']) : [];
        
        // Get current occupants
        $occupantsQuery = "SELECT u.id, u.name, u.avatar, u.status, ro.joined_at
                          FROM room_occupancy ro
                          INNER JOIN users u ON ro.user_id = u.id
                          WHERE ro.room_id = :room_id AND ro.status = 'active'
                          ORDER BY ro.joined_at DESC";
        
        $occupantsStmt = $db->prepare($occupantsQuery);
        $occupantsStmt->bindParam(':room_id', $room_id);
        $occupantsStmt->execute();
        
        $room['occupants'] = $occupantsStmt->fetchAll();
        
        // Check if current user is in this room
        $userInRoomQuery = "SELECT id FROM room_occupancy 
                           WHERE room_id = :room_id AND user_id = :user_id AND status = 'active'";
        $userInRoomStmt = $db->prepare($userInRoomQuery);
        $userInRoomStmt->bindParam(':room_id', $room_id);
        $userInRoomStmt->bindParam(':user_id', $user_id);
        $userInRoomStmt->execute();
        
        $room['user_in_room'] = $userInRoomStmt->rowCount() > 0;
        
        Functions::jsonResponse(true, 'Room details retrieved', $room);
    } else {
        Functions::jsonResponse(false, 'Room not found');
    }
    
} elseif ($_SERVER['REQUEST_METHOD'] == 'POST') {
    // Update room occupancy (join/leave room)
    $data = json_decode(file_get_contents('php://input'), true);
    $room_id = $data['room_id'] ?? null;
    $action = $data['action'] ?? ''; // 'join' or 'leave'
    
    if (!$room_id || !in_array($action, ['join', 'leave'])) {
        Functions::jsonResponse(false, 'Invalid parameters');
    }
    
    if ($action == 'join') {
        // First, leave any current room
        $leaveQuery = "UPDATE room_occupancy SET status = 'left', left_at = NOW() 
                      WHERE user_id = :user_id AND status = 'active'";
        $leaveStmt = $db->prepare($leaveQuery);
        $leaveStmt->bindParam(':user_id', $user_id);
        $leaveStmt->execute();
        
        // Join new room
        $joinQuery = "INSERT INTO room_occupancy (room_id, user_id, status, joined_at) 
                     VALUES (:room_id, :user_id, 'active', NOW())
                     ON DUPLICATE KEY UPDATE status = 'active', joined_at = NOW(), left_at = NULL";
        
        $joinStmt = $db->prepare($joinQuery);
        $joinStmt->bindParam(':room_id', $room_id);
        $joinStmt->bindParam(':user_id', $user_id);
        
        if ($joinStmt->execute()) {
            // Update user's current location
            $locationQuery = "SELECT l.name FROM rooms r 
                             INNER JOIN locations l ON r.location_id = l.id 
                             WHERE r.id = :room_id";
            $locationStmt = $db->prepare($locationQuery);
            $locationStmt->bindParam(':room_id', $room_id);
            $locationStmt->execute();
            $location = $locationStmt->fetch();
            
            $updateUserQuery = "UPDATE users SET current_location = :location WHERE id = :user_id";
            $updateUserStmt = $db->prepare($updateUserQuery);
            $updateUserStmt->bindParam(':location', $location['name']);
            $updateUserStmt->bindParam(':user_id', $user_id);
            $updateUserStmt->execute();
            
            Functions::jsonResponse(true, 'Joined room successfully');
        } else {
            Functions::jsonResponse(false, 'Failed to join room');
        }
    } else {
        // Leave room
        $leaveQuery = "UPDATE room_occupancy SET status = 'left', left_at = NOW() 
                      WHERE user_id = :user_id AND room_id = :room_id AND status = 'active'";
        $leaveStmt = $db->prepare($leaveQuery);
        $leaveStmt->bindParam(':user_id', $user_id);
        $leaveStmt->bindParam(':room_id', $room_id);
        
        if ($leaveStmt->execute()) {
            // Clear user's current location
            $updateUserQuery = "UPDATE users SET current_location = NULL WHERE id = :user_id";
            $updateUserStmt = $db->prepare($updateUserQuery);
            $updateUserStmt->bindParam(':user_id', $user_id);
            $updateUserStmt->execute();
            
            Functions::jsonResponse(true, 'Left room successfully');
        } else {
            Functions::jsonResponse(false, 'Failed to leave room');
        }
    }
}
?>