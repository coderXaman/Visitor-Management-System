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
    $stmt = $conn->prepare("SELECT id FROM visitor WHERE visitor_id = ?");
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

    // Update check-out time and status
    $check_out_time = date('Y-m-d H:i:s');
    $status = 'Exited';

    $update_stmt = $conn->prepare("
        UPDATE visitor 
        SET check_out = ?, status = ?
        WHERE id = ?
    ");

    if (!$update_stmt) {
        respondJson(false, 'Database error: ' . $conn->error);
    }

    $update_stmt->bind_param('ssi', $check_out_time, $status, $id);

    if ($update_stmt->execute()) {
        logActivity($conn, 'CHECKOUT', $visitor_id, 'Visitor checked out');
        respondJson(true, 'Check-out recorded successfully', [
            'check_out_time' => $check_out_time
        ]);
    } else {
        respondJson(false, 'Error recording check-out: ' . $update_stmt->error);
    }

    $update_stmt->close();
} else {
    respondJson(false, 'Invalid request method');
}
?>
