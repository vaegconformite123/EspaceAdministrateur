# 🏢 VÆG CONFORMITÉ - Back Office

## 📋 Description
Back-office d'administration pour l'analyse des visiteurs du site VÆG CONFORMITÉ avec architecture séparée (Backend API + Frontend HTML).

## 🏗️ Architecture
```
Back_office/
├── backend/           # API REST (Node.js/TypeScript)
├── admin-frontend/    # Interface d'administration (HTML/CSS/JS)
├── database/          # Schéma de base de données
└── site-web/          # Site principal de l'entreprise
```

## 🚀 Installation et Démarrage


### 1. Configuration du Backend
```bash
cd backend

# Installer les dépendances
npm install

# Copier la configuration
copy config.env .env

# Modifier .env avec vos paramètres de base de données
```

### 2. Créer le Premier Administrateur
```bash
cd backend
npm run init-admin
```
**Compte créé :**
- Email: admin@vaeg-conformite.com
- Password: VaegAdmin2024!

### 3. Démarrer le Backend
```bash
cd backend
npm run dev
```
Le serveur API sera accessible sur `http://localhost:5000`

### 4. Tester le Frontend
```bash
# Option 1: Ouvrir directement dans le navigateur
admin-frontend/Public/index.html

```

## 🔌 Endpoints API

### Authentification
- `POST /api/auth/login` - Connexion
- `POST /api/auth/register` - Inscription
- `POST /api/auth/logout` - Déconnexion
- `GET /api/auth/profile` - Profil utilisateur

### Informations
- `GET /` - Informations de l'API
- `GET /health` - Statut du serveur

## 🌐 URLs d'Accès

- **Backend API**: http://localhost:5000
- **Frontend Admin**: http://localhost:5500 (Live Server) ou fichier local
- **Health Check**: http://localhost:5000/health

## 🔧 Configuration

### Variables d'Environnement (.env)
```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=votre_mot_de_passe
DB_NAME=bd_backoffice
DB_PORT=3306
JWT_SECRET=votre_secret_jwt
JWT_EXPIRES_IN=24h
PORT=5000
NODE_ENV=development
```

### CORS
Le backend accepte les connexions depuis :
- http://localhost:3000 (React)
- http://localhost:5500 (Live Server)
- http://127.0.0.1:5500
- http://localhost:8080
- http://127.0.0.1:8080

## 📱 Fonctionnalités

### Authentification
- ✅ Connexion avec email/mot de passe
- ✅ Inscription de nouveaux membres
- ✅ Gestion des rôles (admin, modérateur, lecteur)
- ✅ Tokens JWT sécurisés
- ✅ Sessions persistantes

### Dashboard
- ✅ Statistiques des visiteurs
- ✅ Graphiques de tendances
- ✅ Actions rapides
- ✅ Activité récente

## 🛠️ Développement

### Scripts Disponibles
```bash
npm run dev          # Démarrage en mode développement
npm run build        # Compilation TypeScript
npm run start        # Démarrage en production
npm run init-admin   # Création du premier admin
```

### Structure des Dossiers
```
backend/
├── src/
│   ├── controllers/     # Contrôleurs API
│   ├── services/        # Logique métier
│   ├── routes/          # Définition des routes
│   ├── middleware/      # Middleware d'authentification
│   ├── models/          # Modèles de données
│   ├── config/          # Configuration
│   └── types/           # Types TypeScript
```

## 🔒 Sécurité

- ✅ Hachage des mots de passe (bcrypt)
- ✅ Validation des données (Joi)
- ✅ Protection CORS configurée
- ✅ Helmet pour la sécurité HTTP
- ✅ Rate limiting
- ✅ Tokens JWT sécurisés

## 🐛 Dépannage

### Problème de Connexion à la Base
- Vérifiez que MySQL est démarré
- Vérifiez les paramètres dans `.env`
- Testez la connexion : `npm run init-admin`

### Erreur CORS
- Vérifiez que le frontend est sur un port autorisé
- Redémarrez le backend après modification du CORS

### Frontend ne se charge pas
- Vérifiez que le backend est démarré sur le port 5000
- Ouvrez la console du navigateur pour les erreurs
- Utilisez Live Server pour éviter les problèmes CORS


---
**VÆG CONFORMITÉ** - Experts en conformité juridique et réglementaire




