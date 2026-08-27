<?php
require_once 'db.php';

// Check if user is logged in
if (!isset($_SESSION['logged_in']) || $_SESSION['logged_in'] !== true) {
    respondJson(false, 'Unauthorized access');
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $visitor_id = trim($_POST['visitor_id'] ?? '');

    if (empty($visitor_id)) {
        respondJson(false, 'Visitor ID is required');
    }

    // Get visitor record
    $stmt = $conn->prepare("SELECT id, status FROM visitor WHERE visitor_id = ?");
    if (!$stmt) {
        respondJson(false, 'Database error: ' . $conn->error);
    }

    $stmt->bind_param('s', $visitor_id);
    $stmt->execute();
    $result = $stmt->get_result();

    if ($result->num_rows === 0) {
        respondJson(false, 'Visitor not found');
    }

    $visitor = $result->fetch_assoc();
    $id = $visitor['id'];
    $stmt->close();

    // Update check-in time and status
    $check_in_time = date('Y-m-d H:i:s');
    $status = 'Inside';

    $update_stmt = $conn->prepare("
        UPDATE visitor 
        SET check_in = ?, status = ?
        WHERE id = ?
    ");

    if (!$update_stmt) {
        respondJson(false, 'Database error: ' . $conn->error);
    }

    $update_stmt->bind_param('ssi', $check_in_time, $status, $id);

    if ($update_stmt->execute()) {
        logActivity($conn, 'CHECKIN', $visitor_id, 'Visitor checked in');
        respondJson(true, 'Check-in recorded successfully', [
            'check_in_time' => $check_in_time
        ]);
    } else {
        respondJson(false, 'Error recording check-in: ' . $update_stmt->error);
    }

    $update_stmt->close();
} else {
    respondJson(false, 'Invalid request method');
}
?>
