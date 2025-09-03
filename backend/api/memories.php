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
    // Get memories with optional filters
    $location_id = $_GET['location_id'] ?? null;
    $user_only = $_GET['user_only'] ?? false;
    $limit = $_GET['limit'] ?? 20;
    $offset = $_GET['offset'] ?? 0;
    
    $query = "SELECT m.*, u.name as user_name, u.avatar as user_avatar,
                     l.name as location_name, l.floor as location_floor,
                     (SELECT COUNT(*) FROM memory_likes WHERE memory_id = m.id) as like_count,
                     (SELECT COUNT(*) FROM memory_comments WHERE memory_id = m.id) as comment_count,
                     EXISTS(SELECT 1 FROM memory_likes WHERE memory_id = m.id AND user_id = :user_id) as user_liked
              FROM memories m
              INNER JOIN users u ON m.user_id = u.id
              LEFT JOIN locations l ON m.location_id = l.id
              WHERE 1=1";
    
    $params = [':user_id' => $user_id];
    
    if ($location_id) {
        $query .= " AND m.location_id = :location_id";
        $params[':location_id'] = $location_id;
    }
    
    if ($user_only) {
        $query .= " AND m.user_id = :user_id";
    }
    
    $query .= " ORDER BY m.created_at DESC LIMIT :limit OFFSET :offset";
    
    $stmt = $db->prepare($query);
    $stmt->bindParam(':limit', $limit, PDO::PARAM_INT);
    $stmt->bindParam(':offset', $offset, PDO::PARAM_INT);
    
    foreach ($params as $key => $value) {
        if ($key !== ':user_id') {
            $stmt->bindValue($key, $value);
        }
    }
    
    $stmt->execute();
    $memories = $stmt->fetchAll();
    
    Functions::jsonResponse(true, 'Memories retrieved', $memories);
    
} elseif ($_SERVER['REQUEST_METHOD'] == 'POST') {
    // Create new memory
    $data = json_decode(file_get_contents('php://input'), true);
    $description = Functions::sanitize($data['description'] ?? '');
    $location_id = $data['location_id'] ?? null;
    
    if (empty($description)) {
        Functions::jsonResponse(false, 'Description is required');
    }
    
    // Handle file upload if present
    $image_path = null;
    if (!empty($_FILES['image'])) {
        $uploadResult = Functions::handleFileUpload($_FILES['image']);
        if (!$uploadResult['success']) {
            Functions::jsonResponse(false, $uploadResult['message']);
        }
        $image_path = $uploadResult['filename'];
    }
    
    $query = "INSERT INTO memories (user_id, location_id, description, image_path, created_at) 
              VALUES (:user_id, :location_id, :description, :image_path, NOW())";
    
    $stmt = $db->prepare($query);
    $stmt->bindParam(':user_id', $user_id);
    $stmt->bindParam(':location_id', $location_id);
    $stmt->bindParam(':description', $description);
    $stmt->bindParam(':image_path', $image_path);
    
    if ($stmt->execute()) {
        $memory_id = $db->lastInsertId();
        
        // Get the created memory with user info
        $getQuery = "SELECT m.*, u.name as user_name, u.avatar as user_avatar,
                            l.name as location_name
                     FROM memories m
                     INNER JOIN users u ON m.user_id = u.id
                     LEFT JOIN locations l ON m.location_id = l.id
                     WHERE m.id = :memory_id";
        
        $getStmt = $db->prepare($getQuery);
        $getStmt->bindParam(':memory_id', $memory_id);
        $getStmt->execute();
        
        $memory = $getStmt->fetch();
        Functions::jsonResponse(true, 'Memory created successfully', $memory);
    } else {
        Functions::jsonResponse(false, 'Failed to create memory');
    }
}
?>