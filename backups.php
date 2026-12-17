<?php
require_once 'api.php';
$db = require_once '../config/database.php';
$method = $_SERVER['REQUEST_METHOD'];

try {
    $data = ($method === 'RESTORE') ? $_FILES : json_decode(file_get_contents('php://input'), true);
    $email = isset($data['auth_email']) ? filter_var(trim($data['auth_email']), FILTER_SANITIZE_EMAIL) : '';
    $password = isset($data['auth_password']) ? trim($data['auth_password']) : '';

    $user = requireAuth($db, $email, $password);

    if ($method === 'POST') {
        $stmt = $db->query('SELECT * FROM users');
        $users = $stmt->fetchAll();
        $backup = json_encode(['users' => $users, 'timestamp' => date('c')]);
        file_put_contents('../backups/backup_' . date('YmdHis') . '.json', $backup);
        sendResponse(true, [], 'Sauvegarde créée');
    } elseif ($method === 'RESTORE') {
        if (!isset($_FILES['backup_file'])) {
            http_response_code(400);
            sendResponse(false, [], 'Fichier de sauvegarde requis');
        }
        $file = $_FILES['backup_file'];
        if ($file['type'] !== 'application/json') {
            http_response_code(400);
            sendResponse(false, [], 'Fichier JSON requis');
        }
        $backup = json_decode(file_get_contents($file['tmp_name']), true);
        if (isset($backup['users'])) {
            $db->exec('TRUNCATE TABLE users');
            foreach ($backup['users'] as $user) {
                $stmt = $db->prepare('INSERT INTO users (id, username, email, role, password, status, last_login, last_modification, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)');
                $stmt->execute([
                    $user['id'],
                    $user['username'],
                    $user['email'],
                    $user['role'],
                    $user['password'],
                    $user['status'],
                    $user['last_login'],
                    $user['last_modification'],
                    $user['created_at']
                ]);
            }
            sendResponse(true, [], 'Données restaurées');
        } else {
            http_response_code(400);
            sendResponse(false, [], 'Fichier de sauvegarde invalide');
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