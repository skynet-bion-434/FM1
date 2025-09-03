<?php
require_once '../includes/headers.php';
require_once '../includes/auth.php';

$auth = new Auth();

if ($_SERVER['REQUEST_METHOD'] == 'GET') {
    // Check authentication status
    if ($auth->checkAuth()) {
        $user = $auth->getCurrentUser();
        Functions::jsonResponse(true, 'User is authenticated', $user);
    } else {
        Functions::jsonResponse(false, 'User not authenticated');
    }
} else {
    Functions::jsonResponse(false, 'Invalid request method');
}
?>