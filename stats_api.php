<?php

ob_start();
require 'connexion.php';
header('Content-Type: application/json; charset=utf-8');


ob_clean();

$year = isset($_GET['year']) ? (int)$_GET['year'] : date('Y');


if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $data = json_decode(file_get_contents('php://input'), true);

    if (!$data) {
        http_response_code(400);
        echo json_encode(['error' => 'Données JSON invalides']);
        exit;
    }

    try {
        $stmt = $pdo->prepare("
            INSERT INTO projets_investissement (
                intitule, localisation, type_programme, annee_budget, budget_alloue, 
                montant_engage, montant_payee, etat_avancement, situation, date_debut, 
                date_prevue_fin, type_budget, numero_operation, maitre_ouvrage
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ");
        $stmt->execute([
            $data['intitule'] ?? 'Projet sans titre',
            $data['localisation'] ?? 'Inconnue',
            $data['type_programme'] ?? 'normale',
            $year,
            $data['budget_alloue'] ?? 0,
            $data['montant_engage'] ?? 0,
            $data['montant_payee'] ?? 0,
            $data['etat_avancement'] ?? 0,
            $data['situation'] ?? 'non lancé',
            $data['date_debut'] ?? date('Y-m-d'),
            $data['date_prevue_fin'] ?? date('Y-m-d', strtotime('+1 year')),
            $data['type_budget'] ?? 'pcd',
            $data['numero_operation'] ?? 'OP' . time(),
            $data['maitre_ouvrage'] ?? 'DSA Guelma'
        ]);
        echo json_encode(['success' => true, 'message' => 'Projet ajouté']);
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(['error' => 'Erreur d\'insertion : ' . $e->getMessage()]);
    }
    exit;
}


try {
    $projets_actifs = $pdo->query("SELECT COUNT(*) FROM projets_investissement WHERE situation = 'lancé' AND annee_budget = $year")->fetchColumn();
    $da_engages = $pdo->query("SELECT COALESCE(SUM(montant_engage), 0) FROM projets_investissement WHERE annee_budget = $year")->fetchColumn();
    $taux_realisation = $pdo->query("SELECT COALESCE(AVG(etat_avancement), 0) FROM projets_investissement WHERE annee_budget = $year")->fetchColumn();
    $projets_retard = $pdo->query("SELECT COUNT(*) FROM projets_investissement WHERE date_prevue_fin < CURDATE() AND situation != 'clôturé' AND annee_budget = $year")->fetchColumn();

    $monthly_progress = [];
    for ($month = 1; $month <= 12; $month++) {
        $planifie = $pdo->query("SELECT COUNT(*) FROM projets_investissement WHERE MONTH(date_debut) <= $month AND MONTH(date_prevue_fin) >= $month AND annee_budget = $year")->fetchColumn();
        $realise = $pdo->query("SELECT COUNT(*) FROM projets_investissement WHERE etat_avancement >= 100 AND MONTH(date_prevue_fin) = $month AND annee_budget = $year")->fetchColumn();
        $monthly_progress[] = ['month' => date('M', mktime(0, 0, 0, $month, 1)), 'planifie' => (int)$planifie, 'realise' => (int)$realise];
    }

    $location_distribution = $pdo->query("SELECT localisation, COUNT(*) as count FROM projets_investissement WHERE annee_budget = $year GROUP BY localisation")->fetchAll(PDO::FETCH_ASSOC);
    $project_types = $pdo->query("SELECT type_installation, COUNT(*) as count FROM projets_electrification WHERE YEAR(date_debut) = $year GROUP BY type_installation")->fetchAll(PDO::FETCH_ASSOC);
    $project_status = $pdo->query("SELECT situation, COUNT(*) as count FROM projets_investissement WHERE annee_budget = $year GROUP BY situation")->fetchAll(PDO::FETCH_ASSOC);

    $quarterly_budget = [];
    for ($quarter = 1; $quarter <= 4; $quarter++) {
        $month_start = ($quarter - 1) * 3 + 1;
        $month_end = $quarter * 3;
        $budget = $pdo->query("SELECT COALESCE(SUM(budget_alloue), 0) as budget_alloue, COALESCE(SUM(montant_engage), 0) as montant_engage, COALESCE(SUM(montant_payee), 0) as montant_payee FROM projets_investissement WHERE annee_budget = $year AND MONTH(date_debut) BETWEEN $month_start AND $month_end")->fetch(PDO::FETCH_ASSOC);
        $quarterly_budget[] = ['budget_alloue' => (float)$budget['budget_alloue'], 'montant_engage' => (float)$budget['montant_engage'], 'montant_payee' => (float)$budget['montant_payee']];
    }

    $indicateurs = [
        ['indicateur' => 'Taux d\'électrification rurale', 'valeur' => 'N/A', 'cible' => '95%', 'atteinte' => 0, 'tendance' => 'stable'],
        ['indicateur' => 'Délai moyen de réalisation', 'valeur' => 'N/A', 'cible' => '3.5 mois', 'atteinte' => 0, 'tendance' => 'stable'],
        ['indicateur' => 'Coût moyen par ménage', 'valeur' => 'N/A', 'cible' => '11000 DA', 'atteinte' => 0, 'tendance' => 'stable']
    ];

    if (isset($_GET['export']) && $_GET['export'] === 'csv') {
        header('Content-Type: text/csv');
        header('Content-Disposition: attachment; filename="stats_' . $year . '.csv"');
        $output = fopen('php://output', 'w');
        fputcsv($output, ['Indicateur', 'Valeur', 'Cible', 'Atteinte', 'Tendance']);
        foreach ($indicateurs as $item) {
            fputcsv($output, [$item['indicateur'], $item['valeur'], $item['cible'], $item['atteinte'] . '%', $item['tendance']]);
        }
        fclose($output);
        exit;
    }

    $response = [
        'kpi' => [
            'projets_actifs' => (int)$projets_actifs,
            'da_engages' => number_format($da_engages / 1000000, 1) . 'M',
            'taux_realisation' => round($taux_realisation) . '%',
            'projets_retard' => (int)$projets_retard
        ],
        'monthly_progress' => $monthly_progress,
        'location_distribution' => $location_distribution,
        'project_types' => $project_types,
        'project_status' => $project_status,
        'budget_data' => ['quarterly' => $quarterly_budget],
        'indicateurs' => $indicateurs
    ];

    echo json_encode($response);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Erreur serveur : ' . $e->getMessage()]);
}
?>