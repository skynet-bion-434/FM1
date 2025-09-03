<?php
require_once '../includes/headers.php';
require_once '../includes/auth.php';
require_once '../includes/database.php';

$auth = new Auth();
if (!$auth->checkAuth()) {
    Functions::jsonResponse(false, 'Authentication required');
}

$db = (new Database())->getConnection();

if ($_SERVER['REQUEST_METHOD'] == 'GET') {
    // Get all locations or specific location
    $location_id = $_GET['id'] ?? null;
    $floor = $_GET['floor'] ?? null;
    $zone = $_GET['zone'] ?? null;
    
    if ($location_id) {
        // Get specific location
        $query = "SELECT l.*, COUNT(r.id) as room_count 
                  FROM locations l 
                  LEFT JOIN rooms r ON l.id = r.location_id 
                  WHERE l.id = :id 
                  GROUP BY l.id";
        $stmt = $db->prepare($query);
        $stmt->bindParam(':id', $location_id);
        $stmt->execute();
        
        $location = $stmt->fetch();
        
        if ($location) {
            // Get rooms for this location
            $roomsQuery = "SELECT r.*, 
                          (SELECT COUNT(*) FROM room_occupancy WHERE room_id = r.id AND status = 'active') as current_occupancy
                          FROM rooms r 
                          WHERE r.location_id = :location_id";
            $roomsStmt = $db->prepare($roomsQuery);
            $roomsStmt->bindParam(':location_id', $location_id);
            $roomsStmt->execute();
            
            $location['rooms'] = $roomsStmt->fetchAll();
            
            Functions::jsonResponse(true, 'Location details retrieved', $location);
        } else {
            Functions::jsonResponse(false, 'Location not found');
        }
    } else {
        // Get all locations with filters
        $query = "SELECT l.*, 
                 COUNT(r.id) as room_count,
                 SUM(CASE WHEN r.status = 'available' THEN 1 ELSE 0 END) as available_rooms
                 FROM locations l 
                 LEFT JOIN rooms r ON l.id = r.location_id 
                 WHERE 1=1";
        
        $params = [];
        
        if ($floor) {
            $query .= " AND l.floor = :floor";
            $params[':floor'] = $floor;
        }
        
        if ($zone) {
            $query .= " AND l.zone = :zone";
            $params[':zone'] = $zone;
        }
        
        $query .= " GROUP BY l.id ORDER BY l.floor, l.zone, l.name";
        
        $stmt = $db->prepare($query);
        $stmt->execute($params);
        
        $locations = $stmt->fetchAll();
        Functions::jsonResponse(true, 'Locations retrieved', $locations);
    }
}
?>