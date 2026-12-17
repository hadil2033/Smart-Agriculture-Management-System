<?php
$host = '127.0.0.1'; // Hôte de la BDD
$dbname = 'projet_investissement'; // Nom de la BDD
$username = 'root'; // Nom d'utilisateur (à modifier selon votre configuration)
$password = ''; // Mot de passe (à modifier selon votre configuration)

try {
    $pdo = new PDO("mysql:host=$host;dbname=$dbname;charset=utf8mb4", $username, $password);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
} catch (PDOException $e) {
    die("Erreur de connexion : " . $e->getMessage());
}
?>
