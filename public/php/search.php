<?php
require_once 'db.php';

// Check if user is logged in
if (!isset($_SESSION['logged_in']) || $_SESSION['logged_in'] !== true) {
    respondJson(false, 'Unauthorized access');
}

$search_term = trim($_GET['q'] ?? '');

if (empty($search_term)) {
    respondJson(false, 'Search term is required');
}

// Sanitize search term
$search_term = '%' . $search_term . '%';

$query = "
    SELECT * FROM visitor 
    WHERE visitor_id LIKE ? 
       OR visitor_name LIKE ? 
       OR mobile LIKE ? 
       OR email LIKE ? 
       OR company LIKE ?
    ORDER BY visit_date DESC, check_in DESC
    LIMIT 50
";

$stmt = $conn->prepare($query);
if (!$stmt) {
    respondJson(false, 'Database error: ' . $conn->error);
}

$stmt->bind_param('sssss', $search_term, $search_term, $search_term, $search_term, $search_term);
$stmt->execute();
$result = $stmt->get_result();

$visitors = [];
while ($row = $result->fetch_assoc()) {
    $visitors[] = $row;
}

$stmt->close();

respondJson(true, 'Search completed', ['visitors' => $visitors]);
?>
