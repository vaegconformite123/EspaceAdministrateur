class VaegBackoffice {
    constructor() {
        this.currentUser = null;
        this.token = null;
        // Configuration de l'API backend séparée
        this.API_BASE_URL = 'http://localhost:5000';
        this.init();
    }

    async init() {
        // Vérifier si déjà connecté
        await this.checkAuth();
        this.bindEvents();
        this.initNavigation();
        
        // Vérifier la validité du token stocké
        if (this.isLoggedIn()) {
            const isValid = await this.validateStoredToken();
            if (!isValid) {
                this.showLogin();
            }
        }
    }

    bindEvents() {
        // Formulaire de connexion
        const loginForm = document.getElementById('loginForm');
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => this.handleLogin(e));
        }

        // Bouton de déconnexion
        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => this.handleLogout());
        }
        
        // Charger les données du dashboard au démarrage
        if (this.isLoggedIn()) {
            this.loadDashboardData();
        }
    }

    initNavigation() {
        // Gestion de la navigation entre les sections
        const navItems = document.querySelectorAll('.nav-item');
        navItems.forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const section = item.getAttribute('data-section');
                this.showSection(section);
                
                // Mettre à jour l'état actif
                navItems.forEach(nav => nav.classList.remove('active'));
                item.classList.add('active');
            });
        });
    }

    showSection(sectionName) {
        // Masquer toutes les sections
        const sections = document.querySelectorAll('.content-section');
        sections.forEach(section => {
            section.classList.remove('active');
        });

        // Afficher la section demandée
        const targetSection = document.getElementById(sectionName);
        if (targetSection) {
            targetSection.classList.add('active');
        }

        // Charger les données spécifiques à la section
        switch(sectionName) {
            case 'dashboard':
                this.loadDashboardData();
                break;
            case 'content':
                this.loadContentData();
                break;
            case 'consent':
                this.loadConsentData();
                break;
            case 'profile':
                this.loadProfileData();
                break;
        }
    }

    isLoggedIn() {
        return this.currentUser !== null;
    }

    async checkAuth() {
        try {
            // Vérifier d'abord le localStorage
            const savedToken = localStorage.getItem('vaeg_token');
            const savedUser = localStorage.getItem('vaeg_user');
            
            if (savedToken && savedUser) {
                // Restaurer la session
                this.token = savedToken;
                this.currentUser = JSON.parse(savedUser);
                this.showDashboard();
                return;
            }

            // Sinon, vérifier le cookie
            const response = await fetch(`${this.API_BASE_URL}/api/auth/profile`, {
                method: 'GET',
                credentials: 'include',
                headers: {
                    'Content-Type': 'application/json'
                }
            });

            if (response.ok) {
                const data = await response.json();
                this.currentUser = data.data.user;
                this.token = data.data.token;
                
                // Sauvegarder en localStorage
                localStorage.setItem('vaeg_token', this.token);
                localStorage.setItem('vaeg_user', JSON.stringify(this.currentUser));
                
                this.showDashboard();
            } else {
                this.showLogin();
            }
        } catch (error) {
            console.error('Erreur vérification auth:', error);
            this.showLogin();
        }
    }

    async handleLogin(e) {
        e.preventDefault();
        
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        const rememberMe = document.getElementById('rememberMe').checked;
        
        const loginBtn = document.getElementById('loginBtn');
        const btnText = loginBtn.querySelector('.btn-text');
        const btnLoading = loginBtn.querySelector('.btn-loading');
        const errorMessage = document.getElementById('errorMessage');

        // UI Loading
        loginBtn.disabled = true;
        btnText.style.display = 'none';
        btnLoading.style.display = 'inline-flex';
        errorMessage.style.display = 'none';

        try {
            const response = await fetch(`${this.API_BASE_URL}/api/auth/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                credentials: 'include',
                body: JSON.stringify({
                    email,
                    password,
                    remember_me: rememberMe
                })
            });

            const data = await response.json();

            if (data.success) {
                this.currentUser = data.data.user;
                this.token = data.data.token;
                
                // Sauvegarder en localStorage
                localStorage.setItem('vaeg_token', this.token);
                localStorage.setItem('vaeg_user', JSON.stringify(this.currentUser));
                
                // Animation de succès
                loginBtn.style.background = 'var(--vaeg-success)';
                btnLoading.style.display = 'none';
                btnText.style.display = 'inline-flex';
                btnText.textContent = 'Connexion réussie !';
                
                // Rediriger vers le dashboard après un délai
                setTimeout(() => {
                    this.showDashboard();
                }, 1000);
            } else {
                throw new Error(data.message || 'Erreur de connexion');
            }
        } catch (error) {
            console.error('Erreur login:', error);
            errorMessage.textContent = error.message || 'Erreur de connexion';
            errorMessage.style.display = 'block';
            
            // Reset UI
            loginBtn.disabled = false;
            btnLoading.style.display = 'none';
            btnText.style.display = 'inline-flex';
            btnText.textContent = 'Se connecter';
            loginBtn.style.background = '';
        }
    }

    async handleLogout() {
        try {
            await fetch(`${this.API_BASE_URL}/api/auth/logout`, {
                method: 'POST',
                credentials: 'include',
                headers: {
                    'Content-Type': 'application/json'
                }
            });
        } catch (error) {
            console.error('Erreur logout:', error);
        } finally {
            // Nettoyer les données locales ET localStorage
            this.currentUser = null;
            this.token = null;
            localStorage.removeItem('vaeg_token');
            localStorage.removeItem('vaeg_user');
            this.showLogin();
        }
    }

    showLogin() {
        document.getElementById('loginPage').classList.add('active');
        document.getElementById('dashboardPage').classList.remove('active');
    }

    showDashboard() {
        document.getElementById('loginPage').classList.remove('active');
        document.getElementById('dashboardPage').classList.add('active');
        
        // Mettre à jour les informations utilisateur
        this.updateUserInfo();
        
        // Charger les données du dashboard
        this.loadDashboardData();
    }

    updateUserInfo() {
        if (this.currentUser) {
            const userName = document.getElementById('userName');
            const userRole = document.getElementById('userRole');
            const welcomeMessage = document.getElementById('welcomeMessage');
            
            if (userName) {
                userName.textContent = `${this.currentUser.prenom} ${this.currentUser.nom}`;
            }
            
            if (userRole) {
                userRole.textContent = this.translateRole(this.currentUser.role);
            }
            
            if (welcomeMessage) {
                welcomeMessage.textContent = `Bonjour ${this.currentUser.prenom} ${this.currentUser.nom}`;
            }
        }
    }

    translateRole(role) {
        const roleTranslations = {
            'admin': 'Administrateur',
            'moderateur': 'Modérateur',
            'lecteur': 'Lecteur'
        };
        return roleTranslations[role] || role;
    }

    async loadDashboardData() {
        // Simuler le chargement des données du dashboard
        // À remplacer par de vraies requêtes API
        this.updateDashboardStats();
    }

    updateDashboardStats() {
        // Mise à jour des statistiques (simulées pour l'instant)
        const stats = {
            totalVisitors: '1,247',
            totalPages: '8,932',
            avgDuration: '4m 32s',
            bounceRate: '23.4%'
        };

        // Mettre à jour les éléments du DOM
        Object.keys(stats).forEach(key => {
            const element = document.getElementById(key);
            if (element) {
                element.textContent = stats[key];
            }
        });
    }

    loadContentData() {
        // Charger les données pour l'éditeur de contenu
        console.log('Chargement des données de contenu...');
    }

    checkRGPDAccess() {
        // Vérifier l'accès aux paramètres RGPD
        if (this.currentUser && this.currentUser.role === 'admin') {
            // Afficher l'interface RGPD pour les admins
            console.log('Accès RGPD autorisé pour l\'administrateur');
        } else {
            // Afficher le message d'accès restreint
            console.log('Accès RGPD restreint');
        }
    }

    async validateStoredToken() {
        try {
            const savedToken = localStorage.getItem('vaeg_token');
            if (!savedToken) return false;

            const response = await fetch(`${this.API_BASE_URL}/api/auth/profile`, {
                method: 'GET',
                credentials: 'include',
                headers: {
                    'Authorization': `Bearer ${savedToken}`,
                    'Content-Type': 'application/json'
                }
            });

            if (response.ok) {
                const data = await response.json();
                this.currentUser = data.data.user;
                this.token = savedToken;
                return true;
            } else {
                // Token invalide, nettoyer
                localStorage.removeItem('vaeg_token');
                localStorage.removeItem('vaeg_user');
                return false;
            }
        } catch (error) {
            console.error('Erreur validation token:', error);
            return false;
        }
    }

    handleAuthError() {
        // Token expiré ou invalide
        this.currentUser = null;
        this.token = null;
        localStorage.removeItem('vaeg_token');
        localStorage.removeItem('vaeg_user');
        this.showLogin();
    }

    async apiRequest(url, options = {}) {
        try {
            const token = localStorage.getItem('vaeg_token');
            if (token) {
                options.headers = {
                    ...options.headers,
                    'Authorization': `Bearer ${token}`
                };
            }

            const response = await fetch(`${this.API_BASE_URL}${url}`, {
                ...options,
                credentials: 'include'
            });

            if (response.status === 401) {
                this.handleAuthError();
                return null;
            }

            return response;
        } catch (error) {
            console.error('Erreur API:', error);
            return null;
        }
    }

    // Fonctions pour les actions rapides
    exportData() {
        console.log('Export des données...');
        // Implémenter l'export des données
    }

    generateReport() {
        console.log('Génération du rapport...');
        // Implémenter la génération de rapport
    }

    refreshData() {
        console.log('Actualisation des données...');
        this.loadDashboardData();
        
        // Vérifier la validité du token lors de l'actualisation
        this.validateStoredToken().then(isValid => {
            if (!isValid) {
                this.handleAuthError();
            }
        });
        
        // Mise à jour des données comportementales
        this.updateBehaviorStats();
    }

    loadConsentData() {
        // Placeholder pour chargement des données de consentement
        console.log('Chargement des données de consentement');
    }

    loadProfileData() {
        if (this.currentUser) {
            // Pré-remplir le formulaire avec les données actuelles
            document.getElementById('profilePrenom').value = this.currentUser.prenom || '';
            document.getElementById('profileNom').value = this.currentUser.nom || '';
            document.getElementById('profileEmail').value = this.currentUser.email || '';
            document.getElementById('profilePoste').value = this.currentUser.poste || '';
            document.getElementById('profileTelephone').value = this.currentUser.telephone || '';

            // Gérer la soumission du formulaire
            const profileForm = document.getElementById('profileForm');
            if (profileForm) {
                profileForm.removeEventListener('submit', this.handleProfileUpdate);
                profileForm.addEventListener('submit', this.handleProfileUpdate.bind(this));
            }
        }
    }

    async handleProfileUpdate(event) {
        event.preventDefault();

        const formData = new FormData(event.target);
        const updateData = {};

        // Collecter seulement les champs modifiés
        const fields = ['prenom', 'nom', 'email', 'poste', 'telephone', 'currentPassword', 'newPassword', 'confirmPassword'];
        
        fields.forEach(field => {
            const value = formData.get(field);
            if (value && value.trim() !== '') {
                // Pour les champs personnels, vérifier s'ils ont changé
                if (['prenom', 'nom', 'email', 'poste', 'telephone'].includes(field)) {
                    if (value !== (this.currentUser[field] || '')) {
                        updateData[field] = value;
                    }
                } else {
                    // Pour les mots de passe, les inclure directement
                    updateData[field] = value;
                }
            }
        });

        // Validation côté client
        if (updateData.newPassword && updateData.newPassword !== updateData.confirmPassword) {
            this.showProfileError('Les nouveaux mots de passe ne correspondent pas');
            return;
        }

        if (updateData.newPassword && !updateData.currentPassword) {
            this.showProfileError('Le mot de passe actuel est requis pour changer le mot de passe');
            return;
        }

        if (Object.keys(updateData).filter(key => !['confirmPassword'].includes(key)).length === 0) {
            this.showProfileError('Aucune modification détectée');
            return;
        }

        try {
            const response = await this.apiRequest('/api/auth/profile', {
                method: 'PUT',
                body: JSON.stringify(updateData)
            });

            if (response.success) {
                // Mettre à jour les données utilisateur locales
                this.currentUser = { ...this.currentUser, ...response.data.user };
                localStorage.setItem('vaeg_user', JSON.stringify(this.currentUser));

                // Mettre à jour l'affichage
                this.updateUserInfo();
                
                // Réinitialiser le formulaire de mots de passe
                document.getElementById('currentPassword').value = '';
                document.getElementById('newPassword').value = '';
                document.getElementById('confirmPassword').value = '';

                this.showProfileSuccess('Profil mis à jour avec succès');
            } else {
                this.showProfileError(response.message || 'Erreur lors de la mise à jour');
            }
        } catch (error) {
            console.error('Erreur mise à jour profil:', error);
            this.showProfileError('Erreur lors de la mise à jour du profil');
        }
    }

    resetProfileForm() {
        // Recharger les données originales
        this.loadProfileData();
        
        // Vider les champs de mot de passe
        document.getElementById('currentPassword').value = '';
        document.getElementById('newPassword').value = '';
        document.getElementById('confirmPassword').value = '';

        // Masquer les messages
        this.hideProfileMessages();
    }

    confirmDeleteAccount() {
        const confirmed = confirm(
            'Êtes-vous sûr de vouloir supprimer votre compte ?\n\n' +
            'Cette action est IRRÉVERSIBLE et supprimera définitivement :\n' +
            '• Toutes vos données personnelles\n' +
            '• Votre accès au back-office\n' +
            '• Vos paramètres et préférences\n\n' +
            'Cliquez sur OK pour continuer'
        );

        if (confirmed) {
            const doubleConfirm = prompt('Pour confirmer la suppression, tapez "SUPPRIMER" (en majuscules) :');
            
            if (doubleConfirm === 'SUPPRIMER') {
                this.deleteAccount();
            } else {
                alert('Suppression annulée. Le texte de confirmation ne correspond pas.');
            }
        }
    }

    async deleteAccount() {
        try {
            const response = await this.apiRequest('/api/auth/account', {
                method: 'DELETE'
            });

            if (response.success) {
                // Nettoyer les données locales
                localStorage.removeItem('vaeg_token');
                localStorage.removeItem('vaeg_user');
                
                // Afficher un message de confirmation
                alert(response.message);
                
                // Rediriger vers la page de connexion
                this.showLogin();
            } else {
                this.showProfileError(response.message || 'Erreur lors de la suppression du compte');
            }
        } catch (error) {
            console.error('Erreur suppression compte:', error);
            this.showProfileError('Erreur lors de la suppression du compte');
        }
    }

    showProfileSuccess(message) {
        this.hideProfileMessages();
        
        // Créer ou utiliser un élément de message de succès
        let successElement = document.getElementById('profileSuccessMessage');
        if (!successElement) {
            successElement = document.createElement('div');
            successElement.id = 'profileSuccessMessage';
            successElement.className = 'profile-success-message';
            
            const profileForm = document.getElementById('profileForm');
            profileForm.insertBefore(successElement, profileForm.firstChild);
        }
        
        successElement.innerHTML = `
            <i class="fas fa-check-circle"></i>
            ${message}
        `;
        successElement.style.display = 'block';

        // Masquer après 5 secondes
        setTimeout(() => {
            successElement.style.display = 'none';
        }, 5000);
    }

    showProfileError(message) {
        this.hideProfileMessages();
        
        // Créer ou utiliser un élément de message d'erreur
        let errorElement = document.getElementById('profileErrorMessage');
        if (!errorElement) {
            errorElement = document.createElement('div');
            errorElement.id = 'profileErrorMessage';
            errorElement.className = 'profile-error-message';
            
            const profileForm = document.getElementById('profileForm');
            profileForm.insertBefore(errorElement, profileForm.firstChild);
        }
        
        errorElement.innerHTML = `
            <i class="fas fa-exclamation-circle"></i>
            ${message}
        `;
        errorElement.style.display = 'block';
    }

    hideProfileMessages() {
        const successElement = document.getElementById('profileSuccessMessage');
        const errorElement = document.getElementById('profileErrorMessage');
        
        if (successElement) successElement.style.display = 'none';
        if (errorElement) errorElement.style.display = 'none';
    }

    updateBehaviorStats() {
        // Données simulées pour le tracking UX comportemental
        document.getElementById('totalClicks').textContent = Math.floor(Math.random() * 5000) + 2000;
        document.getElementById('avgClicksPerSession').textContent = (Math.random() * 20 + 5).toFixed(1);
        document.getElementById('avgScrollDepth').textContent = Math.floor(Math.random() * 30 + 60) + '%';
        document.getElementById('timeOnPage').textContent = Math.floor(Math.random() * 180 + 120) + 's';
        document.getElementById('hotZones').textContent = Math.floor(Math.random() * 8) + 3;
        document.getElementById('heatmapSessions').textContent = Math.floor(Math.random() * 500) + 100;
    }
}

// Initialisation de l'application
document.addEventListener('DOMContentLoaded', async () => {
    const app = new VaegBackoffice();
    await app.init();
});

// Gestion des erreurs globales
window.addEventListener('unhandledrejection', (event) => {
    console.error('Erreur non gérée:', event.reason);
});

// Fonctions globales pour les boutons d'action
function exportData() {
    if (window.vaegApp) {
        window.vaegApp.exportData();
    }
}

function generateReport() {
    if (window.vaegApp) {
        window.vaegApp.generateReport();
    }
}

function refreshData() {
    if (window.vaegApp) {
        window.vaegApp.refreshData();
    }
}

// Fonctions pour la gestion du profil
function resetProfileForm() {
    if (window.vaegApp) {
        window.vaegApp.resetProfileForm();
    }
}

function confirmDeleteAccount() {
    if (window.vaegApp) {
        window.vaegApp.confirmDeleteAccount();
    }
}
    