<?php
require_once 'db.php';

// Destroy session
session_destroy();

// Clear session data
$_SESSION = [];

echo json_encode([
    'success' => true,
    'message' => 'Logout successful'
]);
?>
