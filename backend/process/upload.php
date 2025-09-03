<?php
require_once '../includes/headers.php';
require_once '../includes/auth.php';
require_once '../includes/functions.php';

$auth = new Auth();
if (!$auth->checkAuth()) {
    Functions::jsonResponse(false, 'Authentication required');
}

if ($_SERVER['REQUEST_METHOD'] == 'POST') {
    $type = $_POST['type'] ?? 'image'; // image or avatar
    
    if (empty($_FILES['file'])) {
        Functions::jsonResponse(false, 'No file uploaded');
    }
    
    $uploadResult = Functions::handleFileUpload($_FILES['file'], $type);
    
    if ($uploadResult['success']) {
        // If it's an avatar, update user record
        if ($type == 'avatar') {
            require_once '../includes/database.php';
            $db = (new Database())->getConnection();
            
            $updateQuery = "UPDATE users SET avatar = :avatar WHERE id = :user_id";
            $updateStmt = $db->prepare($updateQuery);
            $updateStmt->bindParam(':avatar', $uploadResult['filename']);
            $updateStmt->bindParam(':user_id', $_SESSION['user_id']);
            $updateStmt->execute();
            
            // Update session
            $_SESSION['user_avatar'] = $uploadResult['filename'];
        }
        
        Functions::jsonResponse(true, 'File uploaded successfully', [
            'filename' => $uploadResult['filename'],
            'url' => BASE_URL . '/backend/uploads/' . $type . 's/' . $uploadResult['filename']
        ]);
    } else {
        Functions::jsonResponse(false, $uploadResult['message']);
    }
} else {
    Functions::jsonResponse(false, 'Invalid request method');
}
?>