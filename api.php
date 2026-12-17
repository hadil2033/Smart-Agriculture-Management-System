<?php
header('Content-Type: application/json');

function sendResponse($success, $data = [], $message = '') {
    echo json_encode(['success' => $success, 'data' => $data, 'message' => $message]);
    exit;
}

function requireAuth($db, $email, $password) {
    if (empty($email) || empty($password)) {
        http_response_code(401);
        sendResponse(false, [], 'Email et mot de passe requis');
    }
    $stmt = $db->prepare('SELECT id, role, password FROM users WHERE email = ?');
    $stmt->execute([$email]);
    $user = $stmt->fetch();
    if ($user && password_verify($password, $user['password'])) {
        return ['id' => $user['id'], 'role' => $user['role']];
    }
    http_response_code(401);
    sendResponse(false, [], 'Non authentifié');
}
?>