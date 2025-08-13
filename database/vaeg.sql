-- =====================
-- TABLE VISITEURS
-- =====================
CREATE TABLE visiteurs (
    id_visiteur VARCHAR(64) PRIMARY KEY,
    adresse_ip VARCHAR(45),
    pays VARCHAR(100),
    region VARCHAR(100), -- Ajouté
    ville VARCHAR(100),
    code_postal VARCHAR(20), -- Ajouté
    latitude DECIMAL(10,8), -- Ajouté
    longitude DECIMAL(11,8), -- Ajouté
    navigateur VARCHAR(100),
    version_navigateur VARCHAR(50), -- Ajouté
    os VARCHAR(100),
    version_os VARCHAR(50), -- Ajouté
    type_appareil ENUM('desktop', 'mobile', 'tablet'),
    resolution_ecran VARCHAR(20), -- Ajouté
    langue_navigateur VARCHAR(10), -- Ajouté
    fuseau_horaire VARCHAR(50), -- Ajouté
    date_premiere_visite DATETIME,
    date_derniere_visite DATETIME, -- Ajouté
    nb_total_visites INT DEFAULT 1,
    nb_pages_vues_total INT DEFAULT 0, -- Ajouté
    duree_totale_site INT DEFAULT 0, -- Ajouté
    source_acquisition VARCHAR(100), -- Ajouté
    referrer_initial TEXT, -- Ajouté
    statut ENUM('actif', 'inactif', 'bloque') DEFAULT 'actif',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    nb_sessions INT DEFAULT 0,
    duree_totale_visites INT DEFAULT 0
);

-- =====================
-- TABLE SESSIONS
-- =====================
CREATE TABLE sessions (
    id_session VARCHAR(64) PRIMARY KEY,
    id_visiteur VARCHAR(64),
    date_heure_debut DATETIME,
    date_heure_fin DATETIME,
    source_trafic VARCHAR(100),
    nb_pages_vues INT DEFAULT 0,
    duree_session INT DEFAULT 0,
    page_entree TEXT,
    page_sortie TEXT,
    objectif_atteint BOOLEAN DEFAULT FALSE,
    -- Contrainte d'intégrité référentielle : suppression en cascade des sessions si le visiteur est supprimé
    FOREIGN KEY (id_visiteur) REFERENCES visiteurs(id_visiteur) ON DELETE CASCADE ON UPDATE CASCADE
);

-- =====================
-- TABLE PAGES VUES
-- =====================
CREATE TABLE pages_vues (
    id_page_vue BIGINT AUTO_INCREMENT PRIMARY KEY,
    id_session VARCHAR(64),
    id_visiteur VARCHAR(64),
    url_page TEXT,
    date_heure_vue DATETIME,
    temps_passe_page INT,
    profondeur_scroll INT DEFAULT 0,
    nb_clics_page INT DEFAULT 0,
    vitesse_chargement DECIMAL(10,2), -- En secondes
    titre_page VARCHAR(255),
    -- Contrainte d'intégrité référentielle : suppression en cascade des pages vues si la session ou le visiteur est supprimé
    FOREIGN KEY (id_session) REFERENCES sessions(id_session) ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (id_visiteur) REFERENCES visiteurs(id_visiteur) ON DELETE CASCADE ON UPDATE CASCADE
);

-- =====================
-- TABLE INTERACTIONS
-- =====================
CREATE TABLE interactions (
    id_interaction BIGINT AUTO_INCREMENT PRIMARY KEY,
    id_session VARCHAR(64),
    id_visiteur VARCHAR(64),
    id_page_vue BIGINT,
    type_interaction ENUM('clic', 'scroll', 'formulaire', 'video', 'autre'),
    cible_element VARCHAR(255),
    valeur_interaction TEXT,
    date_heure DATETIME,
    -- Contrainte d'intégrité référentielle : suppression en cascade des interactions si la session, le visiteur ou la page vue est supprimé
    FOREIGN KEY (id_session) REFERENCES sessions(id_session) ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (id_visiteur) REFERENCES visiteurs(id_visiteur) ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (id_page_vue) REFERENCES pages_vues(id_page_vue) ON DELETE CASCADE ON UPDATE CASCADE
);

-- =====================
-- TABLE UTILISATEURS ADMIN
-- =====================
CREATE TABLE utilisateurs_admin (
    id_utilisateur INT AUTO_INCREMENT PRIMARY KEY,
    nom VARCHAR(100) NOT NULL,
    prenom VARCHAR(100) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    mot_de_passe VARCHAR(255) NOT NULL,
    poste VARCHAR(100) NOT NULL,
    telephone VARCHAR(20),
    role ENUM('admin', 'moderateur', 'lecteur') DEFAULT 'lecteur',
    statut ENUM('actif', 'inactif', 'suspendu') DEFAULT 'actif',
    date_creation DATETIME DEFAULT CURRENT_TIMESTAMP,
    derniere_connexion DATETIME,
    created_by INT,
    FOREIGN KEY (created_by) REFERENCES utilisateurs_admin(id_utilisateur) ON DELETE SET NULL
);

-- =====================
-- INDEX POUR PERFORMANCE - UTILISATEURS ADMIN
-- =====================
CREATE INDEX idx_utilisateur_email ON utilisateurs_admin(email);
CREATE INDEX idx_utilisateur_role ON utilisateurs_admin(role);
CREATE INDEX idx_utilisateur_statut ON utilisateurs_admin(statut);
CREATE INDEX idx_utilisateur_created_by ON utilisateurs_admin(created_by);

-- =====================
-- TABLE LOGS D'ACTION ADMIN
-- =====================
CREATE TABLE logs_admin (
    id_log BIGINT AUTO_INCREMENT PRIMARY KEY,
    id_utilisateur INT,
    action VARCHAR(255),
    table_affectee VARCHAR(100),
    id_enregistrement VARCHAR(100),
    anciennes_valeurs JSON,
    nouvelles_valeurs JSON,
    adresse_ip VARCHAR(45),
    date_action DATETIME DEFAULT CURRENT_TIMESTAMP,
    -- Contrainte d'intégrité référentielle : si un utilisateur admin est supprimé, les logs restent (ON DELETE SET NULL)
    FOREIGN KEY (id_utilisateur) REFERENCES utilisateurs_admin(id_utilisateur) ON DELETE SET NULL ON UPDATE CASCADE
);

-- =====================
-- INDEX POUR PERFORMANCE
-- =====================
CREATE INDEX idx_visiteur_ip ON visiteurs(adresse_ip);
CREATE INDEX idx_session_visiteur ON sessions(id_visiteur);
CREATE INDEX idx_pagevue_session ON pages_vues(id_session);
CREATE INDEX idx_interaction_session ON interactions(id_session);
