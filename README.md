# 🏢 VÆG CONFORMITÉ - Back Office

Interface d'administration pour analyser les visiteurs et gérer le contenu du site VÆG CONFORMITÉ.

## 🎯 Fonctionnalités

- **📊 Dashboard** : Statistiques de visiteurs en temps réel
- **📈 Analyses** : Graphiques et métriques détaillées
- **✏️ Éditeur de contenu** : Modification des pages du site (WYSIWYG)
- **👤 Gestion utilisateurs** : Profils et permissions
- **🔐 Authentification** : Connexion sécurisée avec JWT

## 🏗️ Architecture

```
Back_office/
├── backend/     # API REST (Node.js + TypeScript + MySQL)
├── public/      # Interface web (HTML + CSS + JavaScript)
└── database/    # Schéma et données de test
```

## 🚀 Démarrage Rapide

### 1. Prérequis
- Node.js 18+
- MySQL 8+
- Navigateur moderne

### 2. Configuration Base de Données
```sql
CREATE DATABASE bd_backoffice;
```
Importer : `database/vaeg.sql` puis `database/donnees_test_dashboard.sql`

### 3. Démarrer le Backend
```bash
cd backend
npm install
npm run dev
```
✅ API disponible sur : http://localhost:5000

### 4. Démarrer le Frontend
```bash
cd public
npx serve . --port 3000
```
✅ Interface disponible sur : http://localhost:3000

### 5. Se Connecter
- **Email** : admin@vaeg-conformite.fr
- **Mot de passe** : Admin123!@#

## 📁 Structure du Projet

### Backend (`/backend`)
- `src/controllers/` - Logique métier
- `src/routes/` - Points d'entrée API
- `src/services/` - Services de données
- `src/middleware/` - Sécurité et authentification
- `config.env` - Configuration (DB, JWT, CORS)

### Frontend (`/public`)
- `index.html` - Page principale
- `components/` - Composants JavaScript (Auth, Dashboard)
- `utils/` - Services API et UI
- `styles.css` - Styles principaux

### Base de Données (`/database`)
- `vaeg.sql` - Schéma des tables
- `donnees_test_dashboard.sql` - Données de test

## 🔧 Configuration

### Variables d'Environnement (`backend/config.env`)
```env
# Base de données
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=bd_backoffice

# Serveur
PORT=5000

# Sécurité
JWT_SECRET=votre_secret_jwt
```

### Ports par Défaut
- **Backend API** : 5000
- **Frontend** : 3000
- **Base de données** : 3306

## 🛠️ Scripts Utiles

```bash
# Backend
npm run dev          # Démarrage développement
npm run build        # Compilation TypeScript
npm run init-admin   # Créer un admin

# Frontend
npx serve . --port 3000    # Serveur de développement
```

## 🔒 Sécurité

- Authentification JWT
- Hashage bcrypt des mots de passe
- Protection CORS configurée
- Middleware de sécurité (Helmet)
- Validation des données (Joi)

## 📊 API Endpoints

### Authentification
- `POST /api/auth/login` - Connexion
- `POST /api/auth/logout` - Déconnexion
- `GET /api/auth/profile` - Profil utilisateur

### Analytics
- `GET /api/analytics/visitors` - Statistiques visiteurs
- `GET /api/analytics/pages` - Pages populaires
- `GET /api/analytics/geographic` - Données géographiques

## 🐛 Résolution de Problèmes

### Erreur de Connexion
1. Vérifier que MySQL fonctionne
2. Vérifier `backend/config.env`
3. Vérifier que les ports 3000 et 5000 sont libres

### Base de Données
```bash
# Réinitialiser les données
cd backend
npm run init-test-data
```

### CORS
Si erreur CORS, vérifier dans `backend/src/server.ts` que `localhost:3000` est autorisé.

## 📝 Notes pour le Développeur

### Technologies Utilisées
- **Backend** : Node.js, Express, TypeScript, MySQL
- **Frontend** : HTML5, CSS3, JavaScript ES6+
- **Sécurité** : JWT, bcrypt, Helmet, CORS

### Points d'Attention
- Les mots de passe sont hashés avec bcrypt
- Les tokens JWT expirent après 24h
- L'éditeur WYSIWYG utilise `contenteditable`
- Les données sont mises en cache côté client (5 min)

### Maintenance
- Logs disponibles dans `backend/logs/`
- Sauvegardes DB recommandées avant modifications
- Tester sur plusieurs navigateurs

## 📞 Support

Pour toute question technique, consulter :
- Les logs du serveur (`backend/logs/`)
- La console du navigateur (F12)
- Les erreurs MySQL dans les logs

---

**Dernière mise à jour** : Août 2024  
**Version** : 1.0.0