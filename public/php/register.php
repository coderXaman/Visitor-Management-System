<?php
require_once 'db.php';

// Check if user is logged in
if (!isset($_SESSION['logged_in']) || $_SESSION['logged_in'] !== true) {
    respondJson(false, 'Unauthorized access');
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    // Get form data
    $visitor_name = trim($_POST['visitor_name'] ?? '');
    $mobile = trim($_POST['mobile'] ?? '');
    $email = trim($_POST['email'] ?? '');
    $company = trim($_POST['company'] ?? '');
    $purpose = trim($_POST['purpose'] ?? '');
    $person_to_meet = trim($_POST['person_to_meet'] ?? '');
    $department = trim($_POST['department'] ?? '');
    $visit_date = trim($_POST['visit_date'] ?? '');
    $check_in = trim($_POST['check_in'] ?? '');
    $id_type = trim($_POST['id_type'] ?? '');
    $id_number = trim($_POST['id_number'] ?? '');

    // Validate required fields
    $required_fields = [
        'visitor_name', 'mobile', 'email', 'company', 'purpose',
        'person_to_meet', 'department', 'id_type', 'id_number'
    ];

    foreach ($required_fields as $field) {
        if (empty($$field)) {
            respondJson(false, ucfirst(str_replace('_', ' ', $field)) . ' is required');
        }
    }

    // Validate email format
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        respondJson(false, 'Invalid email format');
    }

    // Validate mobile (basic validation)
    $mobile_digits = preg_replace('/[^0-9]/', '', $mobile);
    if (strlen($mobile_digits) < 10) {
        respondJson(false, 'Mobile number must have at least 10 digits');
    }

    // Generate unique visitor ID
    $visitor_id = generateVisitorID();

    // Check if visitor ID already exists (rare case)
    $check_stmt = $conn->prepare("SELECT id FROM visitor WHERE visitor_id = ?");
    $check_stmt->bind_param('s', $visitor_id);
    $check_stmt->execute();
    if ($check_stmt->get_result()->num_rows > 0) {
        // Regenerate if exists
        $visitor_id = generateVisitorID() . '-' . time();
    }
    $check_stmt->close();

    // Set default values
    $check_in = !empty($check_in) ? $check_in : date('Y-m-d H:i:s');
    $visit_date = !empty($visit_date) ? $visit_date : date('Y-m-d');
    $status = 'Inside';

    // Prepare and execute insert statement
    $stmt = $conn->prepare("
        INSERT INTO visitor 
        (visitor_id, visitor_name, mobile, email, company, purpose, person_to_meet, 
         department, visit_date, check_in, id_type, id_number, status) 
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ");

    if (!$stmt) {
        respondJson(false, 'Database error: ' . $conn->error);
    }

    $stmt->bind_param(
        'sssssssssss',
        $visitor_id, $visitor_name, $mobile, $email, $company, $purpose,
        $person_to_meet, $department, $visit_date, $check_in, $id_type, $id_number, $status
    );

    if ($stmt->execute()) {
        logActivity($conn, 'REGISTER', $visitor_id, 'Visitor registered');
        respondJson(true, 'Visitor registered successfully', [
            'visitor_id' => $visitor_id,
            'id' => $conn->insert_id
        ]);
    } else {
        respondJson(false, 'Error registering visitor: ' . $stmt->error);
    }

    $stmt->close();
} else {
    respondJson(false, 'Invalid request method');
}
?>
