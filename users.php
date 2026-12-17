<?php
require_once 'api.php';
$db = require_once '../config/database.php';
$method = $_SERVER['REQUEST_METHOD'];

try {
    $data = json_decode(file_get_contents('php://input'), true);
    $email = isset($data['auth_email']) ? filter_var(trim($data['auth_email']), FILTER_SANITIZE_EMAIL) : '';
    $password = isset($data['auth_password']) ? trim($data['auth_password']) : '';

    $user = requireAuth($db, $email, $password);

    if ($method === 'POST') {
        if (isset($data['username'])) {
            $username = trim($data['username']);
            $newEmail = filter_var(trim($data['email']), FILTER_SANITIZE_EMAIL);
            $role = trim($data['role']);
            $newPassword = trim($data['password']);
            $status = trim($data['status']);
            if (empty($username) || empty($newEmail) || empty($role) || empty($newPassword) || empty($status)) {
                http_response_code(400);
                sendResponse(false, [], 'Champs requis');
            }
            if (!in_array($role, ['admin', 'manager', 'technician', 'viewer'])) {
                http_response_code(400);
                sendResponse(false, [], 'Rôle invalide');
            }
            if (!in_array($status, ['active', 'inactive'])) {
                http_response_code(400);
                sendResponse(false, [], 'Statut invalide');
            }
            $stmt = $db->prepare('SELECT COUNT(*) FROM users WHERE email = ?');
            $stmt->execute([$newEmail]);
            if ($stmt->fetchColumn() > 0) {
                http_response_code(400);
                sendResponse(false, [], 'Email déjà utilisé');
            }
            $stmt = $db->prepare('INSERT INTO users (username, email, role, password, status) VALUES (?, ?, ?, ?, ?)');
            $stmt->execute([$username, $newEmail, $role, password_hash($newPassword, PASSWORD_DEFAULT), $status]);
            sendResponse(true, [], 'Utilisateur ajouté');
        } else {
            $stmt = $db->query('SELECT id, username, email, role, status FROM users');
            $users = $stmt->fetchAll();
            sendResponse(true, ['users' => $users], 'Liste des utilisateurs');
        }
    } elseif ($method === 'PUT') {
        $id = isset($data['id']) ? (int)$data['id'] : 0;
        $username = trim($data['username']);
        $newEmail = filter_var(trim($data['email']), FILTER_SANITIZE_EMAIL);
        $role = trim($data['role']);
        $newPassword = isset($data['password']) ? trim($data['password']) : '';
        $status = trim($data['status']);
        if (empty($id) || empty($username) || empty($newEmail) || empty($role) || empty($status)) {
            http_response_code(400);
            sendResponse(false, [], 'Champs requis');
        }
        if (!in_array($role, ['admin', 'manager', 'technician', 'viewer'])) {
            http_response_code(400);
            sendResponse(false, [], 'Rôle invalide');
        }
        if (!in_array($status, ['active', 'inactive'])) {
            http_response_code(400);
            sendResponse(false, [], 'Statut invalide');
        }
        $stmt = $db->prepare('SELECT COUNT(*) FROM users WHERE email = ? AND id != ?');
        $stmt->execute([$newEmail, $id]);
        if ($stmt->fetchColumn() > 0) {
            http_response_code(400);
            sendResponse(false, [], 'Email déjà utilisé');
        }
        $sql = 'UPDATE users SET username = ?, email = ?, role = ?, status = ?';
        $params = [$username, $newEmail, $role, $status];
        if (!empty($newPassword)) {
            $sql .= ', password = ?';
            $params[] = password_hash($newPassword, PASSWORD_DEFAULT);
        }
        $sql .= ' WHERE id = ?';
        $params[] = $id;
        $stmt = $db->prepare($sql);
        $stmt->execute($params);
        sendResponse(true, [], 'Utilisateur mis à jour');
    } elseif ($method === 'DELETE') {
        $id = isset($data['id']) ? (int)$data['id'] : 0;
        if (empty($id)) {
            http_response_code(400);
            sendResponse(false, [], 'ID requis');
        }
        $stmt = $db->prepare('DELETE FROM users WHERE id = ?');
        $stmt->execute([$id]);
        sendResponse(true, [], 'Utilisateur supprimé');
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