-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Hôte : 127.0.0.1
-- Généré le : dim. 25 mai 2025 à 15:49
-- Version du serveur : 10.4.32-MariaDB
-- Version de PHP : 8.1.25

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Base de données : `projet_investissement`
--

-- --------------------------------------------------------

--
-- Structure de la table `backups`
--

CREATE TABLE `backups` (
  `id` int(11) NOT NULL,
  `created_at` datetime DEFAULT current_timestamp(),
  `file_path` varchar(255) NOT NULL,
  `created_by` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Structure de la table `modifications`
--

CREATE TABLE `modifications` (
  `id` int(11) NOT NULL,
  `user_id` int(11) DEFAULT NULL,
  `table_modifiee` varchar(100) DEFAULT NULL,
  `id_enregistrement` int(11) DEFAULT NULL,
  `action` enum('ajout','modification','suppression') DEFAULT NULL,
  `date_action` datetime DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Structure de la table `projets_electrification`
--

CREATE TABLE `projets_electrification` (
  `id` int(11) NOT NULL,
  `intitule` varchar(255) DEFAULT NULL,
  `code_projet` varchar(100) DEFAULT NULL,
  `localisation` varchar(255) DEFAULT NULL,
  `adresse` varchar(255) DEFAULT NULL,
  `type_installation` enum('puits profond','forage','étable agricole','entrepôt') DEFAULT NULL,
  `description_technique` text DEFAULT NULL,
  `date_debut` date DEFAULT NULL,
  `date_prevue_fin` date DEFAULT NULL,
  `fichier_justificatif` varchar(255) DEFAULT NULL,
  `created_by` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `projets_electrification`
--

INSERT INTO `projets_electrification` (`id`, `intitule`, `code_projet`, `localisation`, `adresse`, `type_installation`, `description_technique`, `date_debut`, `date_prevue_fin`, `fichier_justificatif`, `created_by`) VALUES
(1, 'Électrification de puits agricoles', NULL, 'Guelma', NULL, 'puits profond', NULL, '2024-02-01', '2024-11-30', NULL, NULL),
(2, 'Alimentation électrique pour forages', NULL, 'Bouchegouf', NULL, 'forage', NULL, '2024-03-15', '2024-10-31', NULL, NULL),
(3, 'Électrification d\'étables laitières', NULL, 'Oued Zenati', NULL, '', NULL, '2023-06-01', '2023-12-31', NULL, NULL),
(4, 'Installation électrique pour entrepôt agricole', NULL, 'Héliopolis', NULL, 'entrepôt', NULL, '2024-01-01', '2024-09-30', NULL, NULL),
(5, 'Électrification de serres connectées', NULL, 'Aïn Makhlouf', NULL, 'puits profond', NULL, '2024-05-01', '2025-02-28', NULL, NULL);

-- --------------------------------------------------------

--
-- Structure de la table `projets_investissement`
--

CREATE TABLE `projets_investissement` (
  `id` int(11) NOT NULL,
  `intitule` varchar(255) DEFAULT NULL,
  `localisation` varchar(255) DEFAULT NULL,
  `type_programme` enum('normale','urgence','psre','special','complémentaire','pcsc','hp','sud') DEFAULT NULL,
  `annee_budget` int(11) DEFAULT NULL,
  `budget_alloue` decimal(15,2) DEFAULT NULL,
  `montant_engage` decimal(15,2) DEFAULT NULL,
  `montant_payee` decimal(15,2) DEFAULT NULL,
  `etat_avancement` tinyint(4) DEFAULT NULL,
  `entreprise` varchar(255) DEFAULT NULL,
  `situation` enum('lancé','abandonné','avancé','non lancé','clôturé') DEFAULT NULL,
  `cause_non_lancement` text DEFAULT NULL,
  `date_debut` date DEFAULT NULL,
  `date_prevue_fin` date DEFAULT NULL,
  `type_budget` enum('pcd','psd','psc') DEFAULT NULL,
  `numero_operation` varchar(100) DEFAULT NULL,
  `maitre_ouvrage` varchar(255) DEFAULT NULL,
  `fichier_justificatif` varchar(255) DEFAULT NULL,
  `penalite_retard` tinyint(1) DEFAULT 0,
  `created_by` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `projets_investissement`
--

INSERT INTO `projets_investissement` (`id`, `intitule`, `localisation`, `type_programme`, `annee_budget`, `budget_alloue`, `montant_engage`, `montant_payee`, `etat_avancement`, `entreprise`, `situation`, `cause_non_lancement`, `date_debut`, `date_prevue_fin`, `type_budget`, `numero_operation`, `maitre_ouvrage`, `fichier_justificatif`, `penalite_retard`, `created_by`) VALUES
(1, 'Installation de système d\'irrigation goutte-à-goutte', 'Guelma', '', 2024, 45000000.00, 36000000.00, 27000000.00, 75, NULL, 'lancé', NULL, '2024-03-01', '2024-12-31', NULL, NULL, NULL, NULL, 0, NULL),
(2, 'Construction de serres agricoles', 'Bouchegouf', 'psre', 2024, 60000000.00, 48000000.00, 36000000.00, 80, NULL, 'lancé', NULL, '2024-01-15', '2024-11-30', NULL, NULL, NULL, NULL, 0, NULL),
(3, 'Aménagement de pistes agricoles', 'Oued Zenati', 'urgence', 2023, 30000000.00, 27000000.00, 24000000.00, 100, NULL, 'clôturé', NULL, '2023-04-01', '2023-09-30', NULL, NULL, NULL, NULL, 0, NULL),
(4, 'Création d\'une unité de stockage réfrigéré', 'Héliopolis', '', 2024, 70000000.00, 56000000.00, 42000000.00, 60, NULL, 'lancé', NULL, '2024-06-01', '2025-03-31', NULL, NULL, NULL, NULL, 0, NULL),
(5, 'Reboisement et lutte contre l\'érosion', 'Aïn Makhlouf', 'psre', 2023, 25000000.00, 20000000.00, 18000000.00, 90, NULL, 'avancé', NULL, '2023-05-01', '2023-12-31', NULL, NULL, NULL, NULL, 0, NULL),
(6, 'Modernisation des exploitations oléicoles', 'Guelma', '', 2024, 40000000.00, 32000000.00, 20000000.00, 50, NULL, 'lancé', NULL, '2024-07-01', '2025-06-30', NULL, NULL, NULL, NULL, 0, NULL),
(7, 'Installation de système d\'irrigation goutte-à-goutte', 'Guelma', '', 2024, 45000000.00, 36000000.00, 27000000.00, 75, NULL, 'lancé', NULL, '2024-03-01', '2024-12-31', NULL, NULL, NULL, NULL, 0, NULL),
(8, 'Construction de serres agricoles', 'Bouchegouf', 'psre', 2024, 60000000.00, 48000000.00, 36000000.00, 80, NULL, 'lancé', NULL, '2024-01-15', '2024-11-30', NULL, NULL, NULL, NULL, 0, NULL),
(9, 'Aménagement de pistes agricoles', 'Oued Zenati', 'urgence', 2023, 30000000.00, 27000000.00, 24000000.00, 100, NULL, 'clôturé', NULL, '2023-04-01', '2023-09-30', NULL, NULL, NULL, NULL, 0, NULL),
(10, 'Création d\'une unité de stockage réfrigéré', 'Héliopolis', '', 2024, 70000000.00, 56000000.00, 42000000.00, 60, NULL, 'lancé', NULL, '2024-06-01', '2025-03-31', NULL, NULL, NULL, NULL, 0, NULL),
(11, 'Reboisement et lutte contre l\'érosion', 'Aïn Makhlouf', 'psre', 2023, 25000000.00, 20000000.00, 18000000.00, 90, NULL, 'avancé', NULL, '2023-05-01', '2023-12-31', NULL, NULL, NULL, NULL, 0, NULL),
(12, 'Modernisation des exploitations oléicoles', 'Guelma', '', 2024, 40000000.00, 32000000.00, 20000000.00, 50, NULL, 'lancé', NULL, '2024-07-01', '2025-06-30', NULL, NULL, NULL, NULL, 0, NULL);

-- --------------------------------------------------------

--
-- Structure de la table `settings`
--

CREATE TABLE `settings` (
  `id` int(11) NOT NULL,
  `user_id` int(11) DEFAULT NULL,
  `language` enum('fr','en','ar') DEFAULT 'fr',
  `theme` enum('light','dark') DEFAULT 'light',
  `offline_mode` tinyint(1) DEFAULT 0,
  `region` varchar(10) DEFAULT '24',
  `currency` enum('DZD','EUR','USD') DEFAULT 'DZD',
  `two_factor` tinyint(1) DEFAULT 0,
  `session_expiry` enum('15m','30m','1h','2h','never') DEFAULT '30m',
  `auto_backup` tinyint(1) DEFAULT 1,
  `backup_frequency` enum('daily','weekly','monthly') DEFAULT 'daily'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Structure de la table `users`
--

CREATE TABLE `users` (
  `id` int(11) NOT NULL,
  `username` varchar(100) DEFAULT NULL,
  `email` varchar(100) DEFAULT NULL,
  `password` varchar(255) DEFAULT NULL,
  `role` enum('admin','user') DEFAULT 'user',
  `last_login` datetime DEFAULT NULL,
  `last_modification` datetime DEFAULT NULL,
  `created_at` datetime DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Index pour les tables déchargées
--

--
-- Index pour la table `backups`
--
ALTER TABLE `backups`
  ADD PRIMARY KEY (`id`),
  ADD KEY `created_by` (`created_by`);

--
-- Index pour la table `modifications`
--
ALTER TABLE `modifications`
  ADD PRIMARY KEY (`id`),
  ADD KEY `user_id` (`user_id`);

--
-- Index pour la table `projets_electrification`
--
ALTER TABLE `projets_electrification`
  ADD PRIMARY KEY (`id`),
  ADD KEY `created_by` (`created_by`);

--
-- Index pour la table `projets_investissement`
--
ALTER TABLE `projets_investissement`
  ADD PRIMARY KEY (`id`),
  ADD KEY `created_by` (`created_by`);

--
-- Index pour la table `settings`
--
ALTER TABLE `settings`
  ADD PRIMARY KEY (`id`),
  ADD KEY `user_id` (`user_id`);

--
-- Index pour la table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `username` (`username`),
  ADD UNIQUE KEY `email` (`email`);

--
-- AUTO_INCREMENT pour les tables déchargées
--

--
-- AUTO_INCREMENT pour la table `backups`
--
ALTER TABLE `backups`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT pour la table `modifications`
--
ALTER TABLE `modifications`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT pour la table `projets_electrification`
--
ALTER TABLE `projets_electrification`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT pour la table `projets_investissement`
--
ALTER TABLE `projets_investissement`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=13;

--
-- AUTO_INCREMENT pour la table `settings`
--
ALTER TABLE `settings`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT pour la table `users`
--
ALTER TABLE `users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- Contraintes pour les tables déchargées
--

--
-- Contraintes pour la table `backups`
--
ALTER TABLE `backups`
  ADD CONSTRAINT `backups_ibfk_1` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Contraintes pour la table `modifications`
--
ALTER TABLE `modifications`
  ADD CONSTRAINT `modifications_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`);

--
-- Contraintes pour la table `projets_electrification`
--
ALTER TABLE `projets_electrification`
  ADD CONSTRAINT `projets_electrification_ibfk_1` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`);

--
-- Contraintes pour la table `projets_investissement`
--
ALTER TABLE `projets_investissement`
  ADD CONSTRAINT `projets_investissement_ibfk_1` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`);

--
-- Contraintes pour la table `settings`
--
ALTER TABLE `settings`
  ADD CONSTRAINT `settings_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
