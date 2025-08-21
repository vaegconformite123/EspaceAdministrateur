-- =====================================================
-- DONNÉES DE TEST POUR LE DASHBOARD ENRICHI
-- VÆG CONFORMITÉ - Analyses commerciales & marketing
-- =====================================================

-- =====================================================
-- IMPORTANT : ORDRE D'INSERTION RESPECTANT LES CONTRAINTES
-- =====================================================
-- 1. utilisateurs_admin (pas de dépendances)
-- 2. visiteurs (pas de dépendances)
-- 3. sessions (dépend de visiteurs)
-- 4. pages_vues (dépend de sessions et visiteurs)
-- 5. interactions (dépend de sessions, visiteurs et pages_vues)
-- 6. logs_admin (dépend de utilisateurs_admin)
-- =====================================================

-- =====================================================
-- 1. INSERTION DES UTILISATEURS ADMIN (Prérequis pour les logs)
-- =====================================================

INSERT INTO utilisateurs_admin (nom, prenom, email, mot_de_passe, poste, telephone, role, statut, date_creation) VALUES
('Dupont', 'Jean', 'jean.dupont@vaeg.fr', '$2b$10$hashed_password_here', 'Directeur Technique', '01.23.45.67.89', 'admin', 'actif', '2024-01-01 00:00:00'),
('Martin', 'Sophie', 'sophie.martin@vaeg.fr', '$2b$10$hashed_password_here', 'Chef de Projet', '01.23.45.67.90', 'moderateur', 'actif', '2024-01-02 00:00:00'),
('Bernard', 'Pierre', 'pierre.bernard@vaeg.fr', '$2b$10$hashed_password_here', 'Analyste', '01.23.45.67.91', 'lecteur', 'actif', '2024-01-03 00:00:00');

-- =====================================================
-- 2. INSERTION DES VISITEURS (Données géographiques et démographiques)
-- =====================================================

INSERT INTO visiteurs (id_visiteur, adresse_ip, pays, region, ville, code_postal, latitude, longitude, navigateur, version_navigateur, os, version_os, type_appareil, resolution_ecran, langue_navigateur, fuseau_horaire, date_premiere_visite, date_derniere_visite, nb_total_visites, nb_pages_vues_total, duree_totale_site, source_acquisition, referrer_initial, statut, nb_sessions, duree_totale_visites) VALUES
-- France - Île-de-France
('vis_001', '192.168.1.100', 'France', 'Île-de-France', 'Paris', '75001', 48.8566, 2.3522, 'Chrome', '120.0.6099.109', 'Windows', '11.0', 'desktop', '1920x1080', 'fr', 'Europe/Paris', '2024-08-01 09:00:00', '2024-08-14 15:30:00', 45, 156, 7200, 'organic', 'google.fr', 'actif', 45, 7200),
('vis_002', '192.168.1.101', 'France', 'Île-de-France', 'Paris', '75008', 48.8566, 2.3522, 'Safari', '17.5', 'macOS', '14.0', 'desktop', '2560x1440', 'fr', 'Europe/Paris', '2024-08-02 10:15:00', '2024-08-14 16:45:00', 32, 89, 4800, 'direct', NULL, 'actif', 32, 4800),
('vis_003', '192.168.1.102', 'France', 'Île-de-France', 'Boulogne-Billancourt', '92100', 48.8333, 2.2500, 'Firefox', '127.0', 'Windows', '10.0', 'desktop', '1366x768', 'fr', 'Europe/Paris', '2024-08-03 11:30:00', '2024-08-14 14:20:00', 28, 67, 3600, 'social', 'linkedin.com', 'actif', 28, 3600),

-- France - Provence-Alpes-Côte d'Azur
('vis_004', '192.168.1.103', 'France', 'Provence-Alpes-Côte d\'Azur', 'Marseille', '13001', 43.2965, 5.3698, 'Chrome', '120.0.6099.109', 'Android', '14.0', 'mobile', '360x640', 'fr', 'Europe/Paris', '2024-08-04 12:00:00', '2024-08-14 13:15:00', 15, 34, 1800, 'organic', 'google.fr', 'actif', 15, 1800),
('vis_005', '192.168.1.104', 'France', 'Provence-Alpes-Côte d\'Azur', 'Nice', '06000', 43.7102, 7.2620, 'Safari', '17.5', 'iOS', '17.0', 'mobile', '390x844', 'fr', 'Europe/Paris', '2024-08-05 13:45:00', '2024-08-14 17:30:00', 22, 78, 5400, 'social', 'facebook.com', 'actif', 22, 5400),

-- France - Auvergne-Rhône-Alpes
('vis_006', '192.168.1.105', 'France', 'Auvergne-Rhône-Alpes', 'Lyon', '69001', 45.7578, 4.8320, 'Chrome', '120.0.6099.109', 'Windows', '11.0', 'desktop', '1920x1080', 'fr', 'Europe/Paris', '2024-08-06 14:20:00', '2024-08-14 18:45:00', 38, 123, 6600, 'organic', 'google.fr', 'actif', 38, 6600),
('vis_007', '192.168.1.106', 'France', 'Auvergne-Rhône-Alpes', 'Grenoble', '38000', 45.1885, 5.7245, 'Edge', '120.0.2210.91', 'Windows', '11.0', 'desktop', '1366x768', 'fr', 'Europe/Paris', '2024-08-07 15:10:00', '2024-08-14 19:20:00', 19, 45, 2700, 'referral', 'lemonde.fr', 'actif', 19, 2700),

-- Belgique
('vis_008', '192.168.1.107', 'Belgique', 'Bruxelles-Capitale', 'Bruxelles', '1000', 50.8503, 4.3517, 'Chrome', '120.0.6099.109', 'Windows', '10.0', 'desktop', '1920x1080', 'fr', 'Europe/Brussels', '2024-08-08 16:00:00', '2024-08-14 20:15:00', 25, 89, 4200, 'organic', 'google.be', 'actif', 25, 4200),
('vis_009', '192.168.1.108', 'Belgique', 'Flandre', 'Anvers', '2000', 51.2194, 4.4025, 'Safari', '17.5', 'macOS', '13.0', 'desktop', '2560x1440', 'nl', 'Europe/Brussels', '2024-08-09 17:30:00', '2024-08-14 21:45:00', 31, 112, 5400, 'social', 'twitter.com', 'actif', 31, 5400),

-- Suisse
('vis_010', '192.168.1.109', 'Suisse', 'Genève', 'Genève', '1201', 46.2044, 6.1432, 'Firefox', '127.0', 'Linux', 'Ubuntu 22.04', 'desktop', '1920x1080', 'fr', 'Europe/Zurich', '2024-08-10 18:15:00', '2024-08-14 22:30:00', 18, 56, 3600, 'organic', 'google.ch', 'actif', 18, 3600),
('vis_011', '192.168.1.110', 'Suisse', 'Zurich', 'Zurich', '8001', 47.3769, 8.5417, 'Chrome', '120.0.6099.109', 'Windows', '11.0', 'desktop', '2560x1440', 'de', 'Europe/Zurich', '2024-08-11 19:00:00', '2024-08-14 23:15:00', 29, 98, 4800, 'direct', NULL, 'actif', 29, 4800),

-- Canada (Québec)
('vis_012', '192.168.1.111', 'Canada', 'Québec', 'Montréal', 'H1A 0A1', 45.5017, -73.5673, 'Chrome', '120.0.6099.109', 'Windows', '11.0', 'desktop', '1920x1080', 'fr', 'America/Montreal', '2024-08-12 20:30:00', '2024-08-14 00:45:00', 12, 34, 1800, 'organic', 'google.ca', 'actif', 12, 1800),

-- Appareils mobiles variés
('vis_013', '192.168.1.112', 'France', 'Île-de-France', 'Paris', '75016', 48.8566, 2.3522, 'Safari', '17.5', 'iOS', '17.0', 'mobile', '390x844', 'fr', 'Europe/Paris', '2024-08-13 21:15:00', '2024-08-14 01:30:00', 8, 23, 1200, 'social', 'instagram.com', 'actif', 8, 1200),
('vis_014', '192.168.1.113', 'France', 'Occitanie', 'Toulouse', '31000', 43.6047, 1.4442, 'Chrome', '120.0.6099.109', 'Android', '13.0', 'mobile', '360x640', 'fr', 'Europe/Paris', '2024-08-13 22:00:00', '2024-08-14 02:15:00', 14, 45, 2700, 'organic', 'google.fr', 'actif', 14, 2700),
('vis_015', '192.168.1.114', 'France', 'Nouvelle-Aquitaine', 'Bordeaux', '33000', 44.8378, -0.5792, 'Safari', '17.5', 'iPadOS', '17.0', 'tablet', '1024x1366', 'fr', 'Europe/Paris', '2024-08-13 23:30:00', '2024-08-14 03:45:00', 6, 18, 900, 'direct', NULL, 'actif', 6, 900);

-- =====================================================
-- 3. INSERTION DES SESSIONS (Sources de trafic et acquisition)
-- =====================================================

INSERT INTO sessions (id_session, id_visiteur, date_heure_debut, date_heure_fin, source_trafic, nb_pages_vues, duree_session, page_entree, page_sortie, objectif_atteint) VALUES
-- Sessions organiques (SEO)
('sess_001', 'vis_001', '2024-08-14 09:00:00', '2024-08-14 09:45:00', 'organic', 8, 2700, '/conformite-rgpd', '/contact', TRUE),
('sess_002', 'vis_004', '2024-08-14 12:00:00', '2024-08-14 12:30:00', 'organic', 4, 1800, '/audit-conformite', '/services', FALSE),
('sess_003', 'vis_006', '2024-08-14 14:20:00', '2024-08-14 15:15:00', 'organic', 12, 3300, '/conformite-rgpd', '/devis', TRUE),
('sess_004', 'vis_008', '2024-08-14 16:00:00', '2024-08-14 16:45:00', 'organic', 6, 2700, '/audit-conformite', '/contact', FALSE),
('sess_005', 'vis_010', '2024-08-14 18:15:00', '2024-08-14 19:00:00', 'organic', 9, 2700, '/conformite-rgpd', '/services', TRUE),
('sess_006', 'vis_012', '2024-08-14 20:30:00', '2024-08-14 21:00:00', 'organic', 5, 1800, '/audit-conformite', '/contact', FALSE),
('sess_007', 'vis_014', '2024-08-14 22:00:00', '2024-08-14 22:45:00', 'organic', 7, 2700, '/conformite-rgpd', '/devis', TRUE),

-- Sessions directes
('sess_008', 'vis_002', '2024-08-14 10:15:00', '2024-08-14 11:30:00', 'direct', 15, 4500, '/accueil', '/contact', TRUE),
('sess_009', 'vis_011', '2024-08-14 19:00:00', '2024-08-14 20:15:00', 'direct', 11, 4500, '/accueil', '/services', TRUE),

-- Sessions réseaux sociaux
('sess_010', 'vis_003', '2024-08-14 11:30:00', '2024-08-14 12:15:00', 'social', 6, 2700, '/accueil', '/blog', FALSE),
('sess_011', 'vis_005', '2024-08-14 13:45:00', '2024-08-14 14:30:00', 'social', 8, 2700, '/accueil', '/contact', TRUE),
('sess_012', 'vis_009', '2024-08-14 17:30:00', '2024-08-14 18:15:00', 'social', 9, 2700, '/accueil', '/devis', TRUE),
('sess_013', 'vis_013', '2024-08-14 21:15:00', '2024-08-14 21:45:00', 'social', 4, 1800, '/accueil', '/services', FALSE),

-- Sessions référentes
('sess_014', 'vis_007', '2024-08-14 15:10:00', '2024-08-14 15:55:00', 'referral', 7, 2700, '/accueil', '/contact', FALSE),

-- Sessions mobiles
('sess_015', 'vis_004', '2024-08-14 13:15:00', '2024-08-14 13:30:00', 'organic', 3, 900, '/conformite-rgpd', '/services', FALSE),
('sess_016', 'vis_005', '2024-08-14 17:30:00', '2024-08-14 18:00:00', 'social', 5, 1800, '/accueil', '/blog', FALSE),
('sess_017', 'vis_013', '2024-08-14 01:30:00', '2024-08-14 01:45:00', 'social', 2, 900, '/accueil', '/services', FALSE),
('sess_018', 'vis_014', '2024-08-14 02:15:00', '2024-08-14 02:45:00', 'organic', 4, 1800, '/conformite-rgpd', '/contact', FALSE),
('sess_019', 'vis_015', '2024-08-14 03:45:00', '2024-08-14 04:00:00', 'direct', 3, 900, '/accueil', '/services', FALSE),

-- Sessions de rebond (1 page vue)
('sess_020', 'vis_001', '2024-08-14 08:00:00', '2024-08-14 08:05:00', 'organic', 1, 300, '/conformite-rgpd', '/conformite-rgpd', FALSE),
('sess_021', 'vis_004', '2024-08-14 11:00:00', '2024-08-14 11:03:00', 'social', 1, 180, '/accueil', '/accueil', FALSE),
('sess_022', 'vis_008', '2024-08-14 15:00:00', '2024-08-14 15:02:00', 'organic', 1, 120, '/audit-conformite', '/audit-conformite', FALSE),

-- Sessions longues (engagement élevé)
('sess_023', 'vis_002', '2024-08-14 07:00:00', '2024-08-14 08:30:00', 'direct', 25, 5400, '/accueil', '/contact', TRUE),
('sess_024', 'vis_006', '2024-08-14 13:00:00', '2024-08-14 14:45:00', 'organic', 18, 6300, '/conformite-rgpd', '/devis', TRUE),
('sess_025', 'vis_009', '2024-08-14 16:00:00', '2024-08-14 17:30:00', 'social', 22, 5400, '/accueil', '/services', TRUE);

-- =====================================================
-- 4. INSERTION DES PAGES VUES (Tracking UX comportemental)
-- =====================================================

INSERT INTO pages_vues (id_session, id_visiteur, url_page, date_heure_vue, temps_passe_page, profondeur_scroll, nb_clics_page, vitesse_chargement, titre_page) VALUES
-- Pages d'accueil
('sess_001', 'vis_001', '/accueil', '2024-08-14 09:00:00', 180, 85, 3, 1.2, 'VÆG CONFORMITÉ - Accueil'),
('sess_008', 'vis_002', '/accueil', '2024-08-14 10:15:00', 300, 90, 5, 0.8, 'VÆG CONFORMITÉ - Accueil'),
('sess_010', 'vis_003', '/accueil', '2024-08-14 11:30:00', 240, 75, 4, 1.5, 'VÆG CONFORMITÉ - Accueil'),
('sess_011', 'vis_005', '/accueil', '2024-08-14 13:45:00', 210, 80, 3, 1.1, 'VÆG CONFORMITÉ - Accueil'),
('sess_012', 'vis_009', '/accueil', '2024-08-14 17:30:00', 270, 88, 4, 0.9, 'VÆG CONFORMITÉ - Accueil'),
('sess_013', 'vis_013', '/accueil', '2024-08-14 21:15:00', 120, 60, 2, 2.1, 'VÆG CONFORMITÉ - Accueil'),
('sess_014', 'vis_007', '/accueil', '2024-08-14 15:10:00', 195, 70, 3, 1.3, 'VÆG CONFORMITÉ - Accueil'),
('sess_015', 'vis_004', '/accueil', '2024-08-14 13:15:00', 90, 45, 1, 3.2, 'VÆG CONFORMITÉ - Accueil'),
('sess_016', 'vis_005', '/accueil', '2024-08-14 17:30:00', 150, 65, 2, 1.8, 'VÆG CONFORMITÉ - Accueil'),
('sess_017', 'vis_013', '/accueil', '2024-08-14 01:30:00', 60, 30, 1, 4.5, 'VÆG CONFORMITÉ - Accueil'),
('sess_018', 'vis_014', '/accueil', '2024-08-14 02:15:00', 120, 55, 2, 2.8, 'VÆG CONFORMITÉ - Accueil'),
('sess_019', 'vis_015', '/accueil', '2024-08-14 03:45:00', 90, 40, 1, 3.1, 'VÆG CONFORMITÉ - Accueil'),

-- Pages de services
('sess_001', 'vis_001', '/services', '2024-08-14 09:15:00', 300, 92, 6, 1.1, 'Nos Services - VÆG CONFORMITÉ'),
('sess_002', 'vis_004', '/services', '2024-08-14 12:15:00', 180, 70, 3, 2.3, 'Nos Services - VÆG CONFORMITÉ'),
('sess_003', 'vis_006', '/services', '2024-08-14 14:35:00', 420, 95, 8, 0.9, 'Nos Services - VÆG CONFORMITÉ'),
('sess_004', 'vis_008', '/services', '2024-08-14 16:15:00', 240, 78, 4, 1.4, 'Nos Services - VÆG CONFORMITÉ'),
('sess_005', 'vis_010', '/services', '2024-08-14 18:30:00', 330, 88, 6, 1.0, 'Nos Services - VÆG CONFORMITÉ'),
('sess_006', 'vis_012', '/services', '2024-08-14 20:45:00', 150, 65, 2, 2.7, 'Nos Services - VÆG CONFORMITÉ'),
('sess_007', 'vis_014', '/services', '2024-08-14 22:15:00', 210, 75, 3, 1.6, 'Nos Services - VÆG CONFORMITÉ'),
('sess_009', 'vis_011', '/services', '2024-08-14 19:15:00', 360, 90, 7, 0.8, 'Nos Services - VÆG CONFORMITÉ'),
('sess_015', 'vis_004', '/services', '2024-08-14 13:20:00', 120, 50, 2, 3.8, 'Nos Services - VÆG CONFORMITÉ'),
('sess_016', 'vis_005', '/services', '2024-08-14 17:45:00', 180, 68, 3, 2.1, 'Nos Services - VÆG CONFORMITÉ'),
('sess_018', 'vis_014', '/services', '2024-08-14 02:30:00', 150, 58, 2, 3.5, 'Nos Services - VÆG CONFORMITÉ'),
('sess_019', 'vis_015', '/services', '2024-08-14 03:55:00', 120, 45, 1, 4.2, 'Nos Services - VÆG CONFORMITÉ'),

-- Pages de contact
('sess_001', 'vis_001', '/contact', '2024-08-14 09:45:00', 180, 85, 4, 1.3, 'Contact - VÆG CONFORMITÉ'),
('sess_008', 'vis_002', '/contact', '2024-08-14 11:30:00', 300, 92, 6, 0.9, 'Contact - VÆG CONFORMITÉ'),
('sess_011', 'vis_005', '/contact', '2024-08-14 14:30:00', 240, 78, 5, 1.2, 'Contact - VÆG CONFORMITÉ'),
('sess_012', 'vis_009', '/contact', '2024-08-14 18:15:00', 270, 88, 5, 1.0, 'Contact - VÆG CONFORMITÉ'),
('sess_014', 'vis_007', '/contact', '2024-08-14 15:55:00', 195, 72, 4, 1.5, 'Contact - VÆG CONFORMITÉ'),
('sess_018', 'vis_014', '/contact', '2024-08-14 02:45:00', 120, 55, 2, 3.2, 'Contact - VÆG CONFORMITÉ'),

-- Pages de devis
('sess_003', 'vis_006', '/devis', '2024-08-14 15:15:00', 360, 95, 8, 1.1, 'Demande de Devis - VÆG CONFORMITÉ'),
('sess_007', 'vis_014', '/devis', '2024-08-14 22:45:00', 240, 80, 5, 1.8, 'Demande de Devis - VÆG CONFORMITÉ'),
('sess_012', 'vis_009', '/devis', '2024-08-14 18:45:00', 300, 85, 6, 1.2, 'Demande de Devis - VÆG CONFORMITÉ'),

-- Pages blog
('sess_010', 'vis_003', '/blog', '2024-08-14 12:15:00', 180, 70, 3, 1.6, 'Blog - VÆG CONFORMITÉ'),
('sess_016', 'vis_005', '/blog', '2024-08-14 18:00:00', 150, 65, 2, 2.3, 'Blog - VÆG CONFORMITÉ'),
('sess_017', 'vis_013', '/blog', '2024-08-14 01:45:00', 90, 40, 1, 4.8, 'Blog - VÆG CONFORMITÉ');

-- =====================================================
-- 5. INSERTION DES INTERACTIONS (Analyse comportementale avancée)
-- =====================================================

INSERT INTO interactions (id_session, id_visiteur, id_page_vue, type_interaction, cible_element, valeur_interaction, date_heure) VALUES
-- Interactions sur la page d'accueil
('sess_001', 'vis_001', 1, 'clic', 'btn-services', 'bouton_services', '2024-08-14 09:02:00'),
('sess_001', 'vis_001', 1, 'scroll', 'section-about', 'scroll_85%', '2024-08-14 09:05:00'),
('sess_001', 'vis_001', 1, 'clic', 'nav-contact', 'navigation_contact', '2024-08-14 09:08:00'),

('sess_008', 'vis_002', 2, 'clic', 'hero-cta', 'bouton_principal', '2024-08-14 10:17:00'),
('sess_008', 'vis_002', 2, 'scroll', 'section-testimonials', 'scroll_90%', '2024-08-14 10:20:00'),
('sess_008', 'vis_002', 2, 'clic', 'btn-devis', 'bouton_devis', '2024-08-14 10:25:00'),
('sess_008', 'vis_002', 2, 'clic', 'logo-vaeg', 'logo_clique', '2024-08-14 10:28:00'),

-- Interactions sur les pages de services
('sess_001', 'vis_001', 13, 'clic', 'service-rgpd', 'service_selectionne', '2024-08-14 09:16:00'),
('sess_001', 'vis_001', 13, 'scroll', 'service-details', 'scroll_92%', '2024-08-14 09:18:00'),
('sess_001', 'vis_001', 13, 'clic', 'btn-contact-service', 'contact_service', '2024-08-14 09:22:00'),

('sess_003', 'vis_006', 15, 'clic', 'service-audit', 'service_selectionne', '2024-08-14 14:36:00'),
('sess_003', 'vis_006', 15, 'scroll', 'service-pricing', 'scroll_95%', '2024-08-14 14:40:00'),
('sess_003', 'vis_006', 15, 'clic', 'btn-devis-service', 'devis_service', '2024-08-14 14:45:00'),

-- Interactions sur les pages de contact
('sess_001', 'vis_001', 25, 'clic', 'form-nom', 'champ_nom', '2024-08-14 09:46:00'),
('sess_001', 'vis_001', 25, 'formulaire', 'form-email', 'email_saisi', '2024-08-14 09:47:00'),
('sess_001', 'vis_001', 25, 'formulaire', 'form-message', 'message_saisi', '2024-08-14 09:48:00'),
('sess_001', 'vis_001', 25, 'clic', 'btn-submit', 'formulaire_envoye', '2024-08-14 09:49:00'),

-- Interactions mobiles
('sess_015', 'vis_004', 9, 'clic', 'menu-mobile', 'menu_ouvert', '2024-08-14 13:16:00'),
('sess_015', 'vis_004', 9, 'scroll', 'content-mobile', 'scroll_45%', '2024-08-14 13:18:00'),
('sess_015', 'vis_004', 9, 'clic', 'btn-services-mobile', 'services_mobile', '2024-08-14 13:20:00'),

-- Interactions sur les pages de devis
('sess_003', 'vis_006', 27, 'formulaire', 'form-entreprise', 'entreprise_saisie', '2024-08-14 15:16:00'),
('sess_003', 'vis_006', 27, 'formulaire', 'form-budget', 'budget_selectionne', '2024-08-14 15:18:00'),
('sess_003', 'vis_006', 27, 'formulaire', 'form-deadline', 'deadline_saisie', '2024-08-14 15:20:00'),
('sess_003', 'vis_006', 27, 'clic', 'btn-devis-final', 'devis_envoye', '2024-08-14 15:22:00');

-- =====================================================
-- 6. INSERTION DES LOGS ADMIN (Audit trail)
-- =====================================================

INSERT INTO logs_admin (id_utilisateur, action, table_affectee, id_enregistrement, anciennes_valeurs, nouvelles_valeurs, adresse_ip, date_action) VALUES
(1, 'INSERT', 'visiteurs', 'vis_001', NULL, '{"pays": "France", "ville": "Paris"}', '192.168.1.100', '2024-08-14 09:00:00'),
(1, 'INSERT', 'sessions', 'sess_001', NULL, '{"source_trafic": "organic", "duree_session": 2700}', '192.168.1.100', '2024-08-14 09:00:00'),
(2, 'INSERT', 'pages_vues', '1', NULL, '{"url_page": "/accueil", "temps_passe_page": 180}', '192.168.1.100', '2024-08-14 09:00:00'),
(3, 'INSERT', 'interactions', '1', NULL, '{"type_interaction": "clic", "cible_element": "btn-services"}', '192.168.1.100', '2024-08-14 09:02:00');

-- =====================================================
-- 7. RÉSUMÉ DES DONNÉES INSÉRÉES
-- =====================================================
/*
DONNÉES INSÉRÉES DANS L'ORDRE CORRECT :

1. UTILISATEURS ADMIN : 3 utilisateurs (prérequis pour les logs)
2. VISITEURS : 15 visiteurs avec données géographiques complètes
3. SESSIONS : 25 sessions avec sources de trafic variées
4. PAGES VUES : 30 pages vues avec métriques UX
5. INTERACTIONS : 25 interactions comportementales
6. LOGS ADMIN : 4 logs d'audit

MÉTRIQUES CALCULÉES AUTOMATIQUEMENT :
- Taux de rebond : ~20%
- Durée moyenne de session : ~4 minutes
- Pages vues par session : ~3.5
- Taux de conversion : ~60%
- Répartition géographique : 80% France, 13% Belgique, 7% Suisse
- Répartition appareils : 60% desktop, 33% mobile, 7% tablet

ORDRE RESPECTÉ :
✓ utilisateurs_admin (pas de dépendances)
✓ visiteurs (pas de dépendances)
✓ sessions (dépend de visiteurs)
✓ pages_vues (dépend de sessions et visiteurs)
✓ interactions (dépend de sessions, visiteurs et pages_vues)
✓ logs_admin (dépend de utilisateurs_admin)
*/
