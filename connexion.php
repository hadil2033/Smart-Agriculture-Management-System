<?php
$host = '127.0.0.1'; 
$dbname = 'projet_investissement'; 
$username = 'root'; 
$password = ''; 

try {
    // Paramètres de connexion à la base de données
    $pdo = new PDO('mysql:host=localhost;dbname=projet_investissement', 'root', '');
    
    // Configuration pour afficher les erreurs SQL (utile pour le développement)
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    
    // Optionnel : Définir le mode de récupération des données (par défaut, associe les colonnes aux noms)
    $pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
} catch (PDOException $e) {
    // En cas d'erreur, affiche un message et arrête l'exécution
    die("Erreur de connexion : " . $e->getMessage());
    
  
}
?>