<?php
// Start session to manage login state
session_start();

// Hashed password for 'admin123'
$hash = '$2y$10$4ExDbYdo1VvUUUfpgYayte6AIyWpSvQgeJ9GUTARpCn6RBXUnpoxK';

// Set headers for JSON response
header('Content-Type: application/json');

// Get the action from query parameter
$action = isset($_GET['action']) ? $_GET['action'] : '';

// Handle actions
switch ($action) {
    case 'login':
        // Read JSON input
        $input = json_decode(file_get_contents('php://input'), true);
        $password = isset($input['password']) ? $input['password'] : '';

        if (password_verify($password, $hash)) {
            $_SESSION['admin_logged_in'] = true;
            echo json_encode(['success' => true]);
        } else {
            echo json_encode(['success' => false, 'message' => 'Contraseña incorrecta']);
        }
        break;

    case 'check':
        // Check if user is logged in
        $isLoggedIn = isset($_SESSION['admin_logged_in']) && $_SESSION['admin_logged_in'] === true;
        echo json_encode(['logged_in' => $isLoggedIn]);
        break;

    case 'logout':
        // Destroy session
        session_destroy();
        echo json_encode(['success' => true]);
        break;

    default:
        http_response_code(400);
        echo json_encode(['error' => 'Invalid action']);
        break;
}
