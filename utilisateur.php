<?php
session_start();
require 'connexion.php';

if (!isset($_SESSION['user_id'])) {
    header("Location: login.php");
    exit;
}

if ($_SERVER['REQUEST_METHOD'] == 'POST') {
    $username = $_POST['username'];
    $password = $_POST['password'];
    $stmt = $pdo->prepare("INSERT INTO users (username, password) VALUES (?, ?)");
    $stmt->execute([$username, $password]);
    $message = "Utilisateur ajouté avec succès !";
}

$users = $pdo->query("SELECT * FROM users")->fetchAll(PDO::FETCH_ASSOC);
?>
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>Gestion des Utilisateurs</title>
    <link rel="stylesheet" href="style.css">
</head>
<body>
    <div class="container">
        <h2>Gestion des Utilisateurs</h2>
        <?php if (isset($message)) { echo "<p style='color: green;'>$message</p>"; } ?>
        <form method="POST">
            <label>Nom d'utilisateur</label>
            <input type="text" name="username" required>
            <label>Mot de passe</label>
            <input type="password" name="password" required>
            <button type="submit">Ajouter Utilisateur</button>
        </form>
        <h3>Liste des Utilisateurs</h3>
        <table border="1">
            <tr>
                <th>ID</th>
                <th>Nom d'utilisateur</th>
            </tr>
            <?php foreach ($users as $user) { ?>
                <tr>
                    <td><?php echo $user['id']; ?></td>
                    <td><?php echo $user['username']; ?></td>
                </tr>
            <?php } ?>
        </table>
        <a href="stats.html">Retour aux statistiques</a>
    </div>
</body>
</html>