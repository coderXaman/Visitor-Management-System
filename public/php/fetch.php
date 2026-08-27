<?php
require_once 'db.php';

// Check if user is logged in
if (!isset($_SESSION['logged_in']) || $_SESSION['logged_in'] !== true) {
    respondJson(false, 'Unauthorized access');
}

$visitors = [];
$query = "SELECT * FROM visitor ORDER BY visit_date DESC, check_in DESC LIMIT 100";

// Apply filters if provided
if (!empty($_GET['date'])) {
    $date = trim($_GET['date']);
    $query = "SELECT * FROM visitor WHERE DATE(visit_date) = ? ORDER BY check_in DESC";
    $stmt = $conn->prepare($query);
    if (!$stmt) {
        respondJson(false, 'Database error: ' . $conn->error);
    }
    $stmt->bind_param('s', $date);
    $stmt->execute();
    $result = $stmt->get_result();
} else {
    $result = $conn->query($query);
}

if (!$result) {
    respondJson(false, 'Database error: ' . $conn->error);
}

while ($row = $result->fetch_assoc()) {
    $visitors[] = $row;
}

respondJson(true, 'Visitors fetched successfully', ['visitors' => $visitors]);
?>
