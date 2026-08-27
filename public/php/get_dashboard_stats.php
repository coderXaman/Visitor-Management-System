<?php
require_once 'db.php';

// Check if user is logged in
if (!isset($_SESSION['logged_in']) || $_SESSION['logged_in'] !== true) {
    respondJson(false, 'Unauthorized access');
}

// Get total visitors
$total_result = $conn->query("SELECT COUNT(*) as count FROM visitor");
$total_visitors = $total_result->fetch_assoc()['count'] ?? 0;

// Get today's visitors
$today_result = $conn->query("SELECT COUNT(*) as count FROM visitor WHERE DATE(visit_date) = CURDATE()");
$today_visitors = $today_result->fetch_assoc()['count'] ?? 0;

// Get visitors currently inside
$inside_result = $conn->query("SELECT COUNT(*) as count FROM visitor WHERE status = 'Inside'");
$inside_visitors = $inside_result->fetch_assoc()['count'] ?? 0;

// Get visitors exited today
$exited_result = $conn->query("SELECT COUNT(*) as count FROM visitor WHERE status = 'Exited' AND DATE(visit_date) = CURDATE()");
$exited_visitors = $exited_result->fetch_assoc()['count'] ?? 0;

// Get recent activities (last 10)
$recent_query = "
    SELECT id, visitor_id, visitor_name, mobile, purpose, status, check_in
    FROM visitor 
    ORDER BY visit_date DESC, check_in DESC 
    LIMIT 10
";
$recent_result = $conn->query($recent_query);
$recent_activities = [];

if ($recent_result) {
    while ($row = $recent_result->fetch_assoc()) {
        $recent_activities[] = $row;
    }
}

$stats = [
    'total_visitors' => $total_visitors,
    'today_visitors' => $today_visitors,
    'inside_visitors' => $inside_visitors,
    'exited_visitors' => $exited_visitors
];

respondJson(true, 'Dashboard stats fetched', [
    'stats' => $stats,
    'recent' => $recent_activities
]);
?>
