<?php
// Database Configuration
define('DB_HOST', 'localhost');
define('DB_USER', 'root');
define('DB_PASS', '');
define('DB_NAME', 'visitor_management');

// Create connection
$conn = new mysqli(DB_HOST, DB_USER, DB_PASS, DB_NAME);

// Check connection
if ($conn->connect_error) {
    die(json_encode(['success' => false, 'message' => 'Database connection failed: ' . $conn->connect_error]));
}

// Set charset to utf8
$conn->set_charset("utf8");

// Session configuration
session_start();

// Helper function to generate Visitor ID
function generateVisitorID() {
    return 'VIS' . date('Ymd') . rand(1000, 9999);
}

// Helper function to log activities
function logActivity($conn, $type, $visitor_id, $description) {
    $timestamp = date('Y-m-d H:i:s');
    // Activity logging can be extended in the future
}

// CORS Headers if needed
header('Content-Type: application/json; charset=utf-8');

// Helper function to respond with JSON
function respondJson($success, $message = '', $data = []) {
    $response = [
        'success' => $success,
        'message' => $message
    ];
    if (!empty($data)) {
        $response = array_merge($response, $data);
    }
    echo json_encode($response);
    exit;
}
?>
