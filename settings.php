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
        $language = isset($data['language']) ? trim($data['language']) : 'fr';
        $region = isset($data['region']) ? trim($data['region']) : '24';
        $theme = isset($data['theme']) ? trim($data['theme']) : 'light';
        $currency = isset($data['currency']) ? trim($data['currency']) : 'DZD';
        $offline_mode = isset($data['offline_mode']) ? (bool)$data['offline_mode'] : false;

        $stmt = $db->prepare('INSERT INTO settings (user_id, language, region, theme, currency, offline_mode) VALUES (?, ?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE language = ?, region = ?, theme = ?, currency = ?, offline_mode = ?');
        $stmt->execute([$user['id'], $language, $region, $theme, $currency, $offline_mode, $language, $region, $theme, $currency, $offline_mode]);

        sendResponse(true, [
            'language' => $language,
            'region' => $region,
            'theme' => $theme,
            'currency' => $currency,
            'offline_mode' => $offline_mode
        ], 'Paramètres sauvegardés');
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