<?php
require_once '../includes/headers.php';
require_once '../includes/auth.php';

$auth = new Auth();
$result = $auth->logout();

// Clear remember me cookie
setcookie('remember_token', '', time() - 3600, '/', '', false, true);

Functions::jsonResponse($result['success'], $result['message']);
?>