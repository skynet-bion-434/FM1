<?php
// Application Configuration
// CHANGE THIS to match your folder name:
define('BASE_URL', 'http://localhost/findme');
define('SITE_NAME', 'FinOne Campus Navigation');

// File upload Configuration
define('MAX_FILE_SIZE', 5242880); // 5MB in bytes
define('ALLOWED_FILE_TYPES', ['image/jpeg', 'image/png', 'image/gif']);
define('UPLOAD_PATH', dirname(__DIR__) . '/uploads/');

// Security Configuration
define('SESSION_TIMEOUT', 3600); // 1 hour
define('ENCRYPT_COST', 12);

// Debug Mode (set to false in production)
define('DEBUG_MODE', true);

// Error Reporting - Using proper error level constants
if (DEBUG_MODE) {
    // Show all errors in development
    ini_set('display_errors', '1');
    error_reporting(E_ALL);
} else {
    // Turn off all error reporting in production
    ini_set('display_errors', '0');
    error_reporting(0);
}
if (!defined('BASE_URL') || !defined('SITE_NAME')) {
    exit('Configuration error: BASE_URL or SITE_NAME not defined.');
}
// Timezone
date_default_timezone_set('UTC');

// Prevent PHP from adding content encoding header
if (function_exists('ini_set')) {
    ini_set('zlib.output_compression', '0');
}

// Ensure uploads directory exists
if (!file_exists(UPLOAD_PATH)) {
    mkdir(UPLOAD_PATH, 0755, true);
}

?>