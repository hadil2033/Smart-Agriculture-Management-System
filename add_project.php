<?php
header('Content-Type: application/json');

// Exemple de données de test
$projectData = [
    'intitule' => 'Aménagement Hydraulique Test',
    'localisation' => 'Subdivision Nord',
    'type_programme' => 'normale',
    'budget_alloue' => 50000000,
    'montant_engage' => 30000000,
    'montant_payee' => 25000000,
    'etat_avancement' => 60,
    'situation' => 'lancé',
    'date_debut' => '2024-01-15',
    'date_prevue_fin' => '2024-12-31',
    'type_budget' => 'pcd',
    'numero_operation' => 'OP' . time(),
    'maitre_ouvrage' => 'DSA Guelma'
];

// Envoyer une requête POST à stats_api.php
$ch = curl_init('http://localhost/mon_projet1/stats_api.php'); // Remplacez par l'URL correcte
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_POST, true);
curl_setopt($ch, CURLOPT_HTTPHEADER, ['Content-Type: application/json']);
curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($projectData));

$response = curl_exec($ch);
$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);

if ($httpCode === 200) {
    echo $response;
} else {
    echo json_encode(['error' => 'Échec de l\'ajout du projet', 'response' => $response]);
}
?>