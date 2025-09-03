<?php
require_once '../includes/headers.php';
require_once '../includes/auth.php';

if ($_SERVER['REQUEST_METHOD'] == 'POST') {
    // Get and sanitize input data
    $data = json_decode(file_get_contents('php://input'), true);
    $email = Functions::sanitize($data['email'] ?? '');
    $password = $data['password'] ?? '';
    $remember = $data['remember'] ?? false;
    
    // Validate input
    if (empty($email) || empty($password)) {
        Functions::jsonResponse(false, 'Email and password are required');
    }
    
    if (!Functions::isValidEmail($email)) {
        Functions::jsonResponse(false, 'Invalid email format');
    }
    
    // Attempt login
    $auth = new Auth();
    $result = $auth->login($email, $password);
    
    if ($result['success']) {
        // Set remember me cookie if requested
        if ($remember) {
            $token = Functions::generateToken();
            setcookie('remember_token', $token, time() + (30 * 24 * 3600), '/', '', false, true);
        }
        
        Functions::jsonResponse(true, $result['message'], $result['user']);
    } else {
        Functions::jsonResponse(false, $result['message']);
    }
} else {
    Functions::jsonResponse(false, 'Invalid request method');
}
?>