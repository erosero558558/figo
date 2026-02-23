<?php
/**
 * AUTHENTICATION HANDLER - Piel en Armonía
 *
 * Handles login, logout, and session checks.
 */

session_start();

// Admin password hash (admin123)
$ADMIN_PASSWORD_HASH = '$2y$10$rNrzYQ5y5T6P0zanp6oMIuRTAxV2Cv75WCzzQQzmEb5cqDLqHg50O';

header('Content-Type: application/json');

$action = $_GET['action'] ?? '';

if ($action === 'login') {
    $input = json_decode(file_get_contents('php://input'), true);
    $password = $input['password'] ?? '';

    if (password_verify($password, $ADMIN_PASSWORD_HASH)) {
        $_SESSION['admin_logged_in'] = true;
        echo json_encode(['success' => true]);
    } else {
        http_response_code(401);
        echo json_encode(['success' => false, 'message' => 'Contraseña incorrecta']);
    }
} elseif ($action === 'check') {
    if (isset($_SESSION['admin_logged_in']) && $_SESSION['admin_logged_in'] === true) {
        echo json_encode(['isLoggedIn' => true]);
    } else {
        echo json_encode(['isLoggedIn' => false]);
    }
} elseif ($action === 'logout') {
    session_destroy();
    echo json_encode(['success' => true]);
} else {
    http_response_code(400);
    echo json_encode(['error' => 'Acción no válida']);
}
