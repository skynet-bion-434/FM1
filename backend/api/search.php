<?php
require_once '../includes/headers.php';
require_once '../includes/auth.php';
require_once '../includes/database.php';

$auth = new Auth();
if (!$auth->checkAuth()) {
    Functions::jsonResponse(false, 'Authentication required');
}

$db = (new Database())->getConnection();
$query = $_GET['q'] ?? '';
$type = $_GET['type'] ?? 'all'; // all, locations, users, rooms

if (empty($query)) {
    Functions::jsonResponse(false, 'Search query is required');
}

$results = [];
$searchTerm = "%$query%";

try {
    if ($type == 'all' || $type == 'locations') {
        // Search locations
        $locationQuery = "SELECT l.*, 
                         COUNT(r.id) as room_count,
                         SUM(CASE WHEN r.status = 'available' THEN 1 ELSE 0 END) as available_rooms
                         FROM locations l 
                         LEFT JOIN rooms r ON l.id = r.location_id 
                         WHERE l.name LIKE :search OR l.description LIKE :search
                         GROUP BY l.id";
        
        $locationStmt = $db->prepare($locationQuery);
        $locationStmt->bindParam(':search', $searchTerm);
        $locationStmt->execute();
        $results['locations'] = $locationStmt->fetchAll();
    }
    
    if ($type == 'all' || $type == 'users') {
        // Search users (excluding current user)
        $userQuery = "SELECT id, name, email, avatar, status, current_location, 
                             student_id, department
                      FROM users 
                      WHERE (name LIKE :search OR email LIKE :search OR student_id LIKE :search)
                      AND id != :user_id
                      AND status = 'active'";
        
        $userStmt = $db->prepare($userQuery);
        $userStmt->bindParam(':search', $searchTerm);
        $userStmt->bindParam(':user_id', $_SESSION['user_id']);
        $userStmt->execute();
        $results['users'] = $userStmt->fetchAll();
    }
    
    if ($type == 'all' || $type == 'rooms') {
        // Search rooms
        $roomQuery = "SELECT r.*, l.name as location_name, l.floor, l.zone,
                             (SELECT COUNT(*) FROM room_occupancy WHERE room_id = r.id AND status = 'active') as current_occupancy
                      FROM rooms r
                      INNER JOIN locations l ON r.location_id = l.id
                      WHERE r.name LIKE :search OR r.description LIKE :search
                      ORDER BY l.floor, l.zone, r.name";
        
        $roomStmt = $db->prepare($roomQuery);
        $roomStmt->bindParam(':search', $searchTerm);
        $roomStmt->execute();
        $results['rooms'] = $roomStmt->fetchAll();
    }
    
    // Save search history
    $historyQuery = "INSERT INTO search_history (user_id, query, results_count, created_at) 
                    VALUES (:user_id, :query, :results_count, NOW())";
    
    $historyStmt = $db->prepare($historyQuery);
    $totalResults = count($results['locations'] ?? []) + count($results['users'] ?? []) + count($results['rooms'] ?? []);
    $historyStmt->bindParam(':user_id', $_SESSION['user_id']);
    $historyStmt->bindParam(':query', $query);
    $historyStmt->bindParam(':results_count', $totalResults);
    $historyStmt->execute();
    
    Functions::jsonResponse(true, 'Search completed', $results);
    
} catch (PDOException $e) {
    Functions::jsonResponse(false, 'Search error: ' . $e->getMessage());
}
?>