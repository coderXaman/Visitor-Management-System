<?php
require_once 'db.php';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $username = trim($_POST['username'] ?? '');
    $password = trim($_POST['password'] ?? '');

    // Validation
    if (empty($username) || empty($password)) {
        respondJson(false, 'Username and password are required');
    }

    if (strlen($username) < 3) {
        respondJson(false, 'Invalid username or password');
    }

    // Prepare SQL statement to prevent SQL injection
    $stmt = $conn->prepare("SELECT id, username, name, role, password FROM admin WHERE username = ?");
    if (!$stmt) {
        respondJson(false, 'Database error: ' . $conn->error);
    }

    $stmt->bind_param('s', $username);
    $stmt->execute();
    $result = $stmt->get_result();

    if ($result->num_rows === 1) {
        $user = $result->fetch_assoc();
        
        // Verify password (using password_verify for hashed passwords)
        // For demo purposes, we also support plain text comparison
        if (password_verify($password, $user['password']) || $user['password'] === $password) {
            // Set session variables
            $_SESSION['user_id'] = $user['id'];
            $_SESSION['user_name'] = $user['name'];
            $_SESSION['user_role'] = $user['role'];
            $_SESSION['username'] = $user['username'];
            $_SESSION['logged_in'] = true;

            respondJson(true, 'Login successful', [
                'redirect' => 'dashboard.html',
                'user_name' => $user['name'],
                'user_role' => $user['role']
            ]);
        } else {
            respondJson(false, 'Invalid username or password');
        }
    } else {
        respondJson(false, 'Invalid username or password');
    }

    $stmt->close();
} else {
    respondJson(false, 'Invalid request method');
}
?>
