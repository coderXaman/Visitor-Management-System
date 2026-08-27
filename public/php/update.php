<?php
require_once 'db.php';

// Check if user is logged in
if (!isset($_SESSION['logged_in']) || $_SESSION['logged_in'] !== true) {
    respondJson(false, 'Unauthorized access');
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $id = intval($_POST['id'] ?? 0);
    $visitor_name = trim($_POST['visitor_name'] ?? '');
    $mobile = trim($_POST['mobile'] ?? '');
    $email = trim($_POST['email'] ?? '');
    $company = trim($_POST['company'] ?? '');
    $purpose = trim($_POST['purpose'] ?? '');
    $person_to_meet = trim($_POST['person_to_meet'] ?? '');
    $department = trim($_POST['department'] ?? '');
    $id_type = trim($_POST['id_type'] ?? '');
    $id_number = trim($_POST['id_number'] ?? '');
    $status = trim($_POST['status'] ?? 'Inside');

    // Validate
    if ($id <= 0 || empty($visitor_name) || empty($mobile)) {
        respondJson(false, 'Required fields are missing');
    }

    // Validate email
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        respondJson(false, 'Invalid email format');
    }

    // Check if record exists
    $check_stmt = $conn->prepare("SELECT id FROM visitor WHERE id = ?");
    $check_stmt->bind_param('i', $id);
    $check_stmt->execute();
    if ($check_stmt->get_result()->num_rows === 0) {
        respondJson(false, 'Visitor record not found');
    }
    $check_stmt->close();

    // Update record
    $stmt = $conn->prepare("
        UPDATE visitor 
        SET visitor_name = ?, mobile = ?, email = ?, company = ?, 
            purpose = ?, person_to_meet = ?, department = ?, 
            id_type = ?, id_number = ?, status = ?
        WHERE id = ?
    ");

    if (!$stmt) {
        respondJson(false, 'Database error: ' . $conn->error);
    }

    $stmt->bind_param(
        'ssssssssssi',
        $visitor_name, $mobile, $email, $company, $purpose,
        $person_to_meet, $department, $id_type, $id_number, $status, $id
    );

    if ($stmt->execute()) {
        respondJson(true, 'Visitor record updated successfully');
    } else {
        respondJson(false, 'Error updating record: ' . $stmt->error);
    }

    $stmt->close();
} else {
    respondJson(false, 'Invalid request method');
}
?>
