<?php
require_once 'api.php';
$db = require_once '../config/database.php';
$method = $_SERVER['REQUEST_METHOD'];

try {
    $data = json_decode(file_get_contents('php://input'), true);
    $email = isset($data['auth_email']) ? filter_var(trim($data['auth_email']), FILTER_SANITIZE_EMAIL) : '';
    $password = isset($data['auth_password']) ? trim($data['auth_password']) : '';

    $user = requireAuth($db, $email, $password);

    if ($method === 'PUT') {
        $current_password = isset($data['current_password']) ? trim($data['current_password']) : '';
        $new_password = isset($data['new_password']) ? trim($data['new_password']) : '';
        $two_factor = isset($data['two_factor']) ? (bool)$data['two_factor'] : false;
        $session_expiry = isset($data['session_expiry']) ? (int)$data['session_expiry'] : 1800;

        if (empty($current_password) || empty($new_password)) {
            http_response_code(400);
            sendResponse(false, [], 'Mots de passe requis');
        }

        $stmt = $db->prepare('SELECT password FROM users WHERE email = ?');
        $stmt->execute([$email]);
        $user = $stmt->fetch();

        if ($user && password_verify($current_password, $user['password'])) {
            $stmt = $db->prepare('UPDATE users SET password = ? WHERE email = ?');
            $stmt->execute([password_hash($new_password, PASSWORD_DEFAULT), $email]);
            $stmt = $db->prepare('INSERT INTO security_settings (user_id, two_factor, session_expiry) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE two_factor = ?, session_expiry = ?');
            $stmt->execute([$user['id'], $two_factor, $session_expiry, $two_factor, $session_expiry]);
            sendResponse(true, [], 'Sécurité mise à jour');
        } else {
            http_response_code(401);
            sendResponse(false, [], 'Mot de passe actuel incorrect');
        }
    } else {
        http_response_code(405);
        sendResponse(false, [], 'Méthode non autorisée');
    }
} catch (PDOException $e) {
    error_log("Erreur PDO: " . $e->getMessage());
    http_response_code(500);
    sendResponse(false, [], 'Erreur base de données: ' . $e->getMessage());
}
?>