<?php
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed']);
    exit;
}

$input = json_decode(file_get_contents('php://input'), true);
$password = $input['password'] ?? '';

// Hardcoded hash for 'admin123'
// Generated using password_hash('admin123', PASSWORD_DEFAULT)
$hash = '$2y$10$qvSV5nGJcTja1e9DHx0cGu6oOygQFb2Z2ML4cGKup4RcGb3J8pKwm';

if (password_verify($password, $hash)) {
    echo json_encode(['success' => true]);
} else {
    echo json_encode(['success' => false, 'error' => 'Invalid password']);
}
