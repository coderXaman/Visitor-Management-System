<?php
require_once 'db.php';

// Check if user is logged in
if (!isset($_SESSION['logged_in']) || $_SESSION['logged_in'] !== true) {
    respondJson(false, 'Unauthorized access');
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $id = intval($_POST['id'] ?? 0);

    if ($id <= 0) {
        respondJson(false, 'Invalid visitor ID');
    }

    // Check if record exists
    $check_stmt = $conn->prepare("SELECT visitor_id FROM visitor WHERE id = ?");
    $check_stmt->bind_param('i', $id);
    $check_stmt->execute();
    $result = $check_stmt->get_result();
    
    if ($result->num_rows === 0) {
        respondJson(false, 'Visitor record not found');
    }
    
    $visitor = $result->fetch_assoc();
    $visitor_id = $visitor['visitor_id'];
    $check_stmt->close();

    // Delete record
    $stmt = $conn->prepare("DELETE FROM visitor WHERE id = ?");
    if (!$stmt) {
        respondJson(false, 'Database error: ' . $conn->error);
    }

    $stmt->bind_param('i', $id);

    if ($stmt->execute()) {
        logActivity($conn, 'DELETE', $visitor_id, 'Visitor record deleted');
        respondJson(true, 'Visitor record deleted successfully');
    } else {
        respondJson(false, 'Error deleting record: ' . $stmt->error);
    }

    $stmt->close();
} else {
    respondJson(false, 'Invalid request method');
}
?>
