<?php
require_once 'db.php';

$response = [
    'logged_in' => false,
    'user_name' => '',
    'user_role' => '',
    'username' => ''
];

if (isset($_SESSION['logged_in']) && $_SESSION['logged_in'] === true) {
    $response['logged_in'] = true;
    $response['user_name'] = $_SESSION['user_name'] ?? '';
    $response['user_role'] = $_SESSION['user_role'] ?? '';
    $response['username'] = $_SESSION['username'] ?? '';
}

echo json_encode($response);
?>
