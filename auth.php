<?php
require_once 'api.php';
$db = require_once '../config/database.php';
$method = $_SERVER['REQUEST_METHOD'];

try {
    if ($method === 'POST') {
        // Loguer les données brutes reçues
        $rawInput = file_get_contents('php://input');
        error_log("Données brutes reçues dans auth.php : " . $rawInput);

        $data = json_decode($rawInput, true);
        // Vérifier les erreurs de parsing JSON
        if (json_last_error() !== JSON_ERROR_NONE) {
            error_log("Erreur JSON dans auth.php : " . json_last_error_msg());
            http_response_code(400);
            sendResponse(false, [], 'Erreur de parsing JSON');
        }
        // Loguer les données après parsing
        error_log("Données après parsing dans auth.php : " . print_r($data, true));

        $email = isset($data['email']) ? trim($data['email']) : '';
        $password = isset($data['password']) ? trim($data['password']) : '';
        // Loguer les valeurs finales
        error_log("Email après traitement dans auth.php : $email, Password : $password");

        if (empty($email) || empty($password)) {
            http_response_code(400);
            sendResponse(false, [], 'Email et mot de passe requis');
        }

        $stmt = $db->prepare('SELECT id, role, password FROM users WHERE email = ?');
        $stmt->execute([$email]);
        $user = $stmt->fetch();

        if ($user && password_verify($password, $user['password'])) {
            error_log("Authentification réussie pour email : $email");
            sendResponse(true, ['user_id' => $user['id'], 'role' => $user['role'], 'email' => $email], 'Connexion réussie');
        } else {
            error_log("Échec de l'authentification pour email : $email, mot de passe fourni : $password");
            http_response_code(401);
            sendResponse(false, [], 'Identifiants incorrects');
        }
    } elseif ($method === 'DELETE') {
        sendResponse(true, [], 'Déconnexion réussie');
    } else {
        http_response_code(405);
        sendResponse(false, [], 'Méthode non autorisée');
    }
} catch (PDOException $e) {
    error_log("Erreur PDO dans auth.php : " . $e->getMessage());
    http_response_code(500);
    sendResponse(false, [], 'Erreur base de données: ' . $e->getMessage());
}
?>