<?php
require_once 'db.php';

// Check if user is logged in
if (!isset($_SESSION['logged_in']) || $_SESSION['logged_in'] !== true) {
    respondJson(false, 'Unauthorized access');
}

$type = trim($_GET['type'] ?? '');
$start_date = trim($_GET['start'] ?? '');
$end_date = trim($_GET['end'] ?? '');

if (empty($type) || empty($start_date) || empty($end_date)) {
    respondJson(false, 'Report type and date range are required');
}

// Validate dates
if (!strtotime($start_date) || !strtotime($end_date)) {
    respondJson(false, 'Invalid date format');
}

// Ensure start date is before end date
if (strtotime($start_date) > strtotime($end_date)) {
    $temp = $start_date;
    $start_date = $end_date;
    $end_date = $temp;
}

$report_data = [];
$query = "";

switch ($type) {
    case 'daily':
        // Daily report - for a specific date
        $query = "
            SELECT * FROM visitor 
            WHERE DATE(visit_date) = ?
            ORDER BY check_in DESC
        ";
        $stmt = $conn->prepare($query);
        if (!$stmt) {
            respondJson(false, 'Database error: ' . $conn->error);
        }
        $stmt->bind_param('s', $start_date);
        break;

    case 'monthly':
        // Monthly report - for a date range
        $query = "
            SELECT * FROM visitor 
            WHERE visit_date BETWEEN ? AND ?
            ORDER BY visit_date DESC, check_in DESC
        ";
        $stmt = $conn->prepare($query);
        if (!$stmt) {
            respondJson(false, 'Database error: ' . $conn->error);
        }
        $stmt->bind_param('ss', $start_date, $end_date);
        break;

    case 'custom':
        // Custom report - for a date range
        $query = "
            SELECT * FROM visitor 
            WHERE visit_date BETWEEN ? AND ?
            ORDER BY visit_date DESC, check_in DESC
        ";
        $stmt = $conn->prepare($query);
        if (!$stmt) {
            respondJson(false, 'Database error: ' . $conn->error);
        }
        $stmt->bind_param('ss', $start_date, $end_date);
        break;

    default:
        respondJson(false, 'Invalid report type');
}

$stmt->execute();
$result = $stmt->get_result();

while ($row = $result->fetch_assoc()) {
    $report_data[] = $row;
}

$stmt->close();

if (empty($report_data)) {
    respondJson(true, 'No data found for the specified period', ['report' => []]);
} else {
    respondJson(true, 'Report generated successfully', ['report' => $report_data]);
}
?>
