/**
 * Composant d'authentification pour VÆG CONFORMITÉ Back Office
 * Gestion de la connexion et déconnexion
 */

class AuthComponent {
    constructor(ui, api) {
        this.ui = ui || new UIService();
        this.api = api || new APIService();
        this.currentUser = null;
        this.isAuthenticated = false;
    }

    /**
     * Initialisation du composant
     */
    async init() {
        this.bindEvents();
        await this.checkInitialAuth();
    }

    /**
     * Lier les événements
     */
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

        // Bouton de profil
        const profileBtn = document.getElementById('profileBtn');
        if (profileBtn) {
            profileBtn.addEventListener('click', () => this.openProfileModal());
        }

        // Modal de profil
        this.bindProfileModalEvents();
    }

    /**
     * Lier les événements du modal de profil
     */
    bindProfileModalEvents() {
        const profileModal = document.getElementById('profileModal');
        if (profileModal) {
            // Fermeture du modal
            profileModal.addEventListener('click', (e) => {
                if (e.target === profileModal) {
                    this.closeProfileModal();
                }
            });

            // Formulaire de profil
            const profileForm = document.getElementById('profileForm');
            if (profileForm) {
                profileForm.addEventListener('submit', (e) => this.handleProfileUpdate(e));
            }
        }
    }

    /**
     * Vérifier l'authentification initiale
     */
    async checkInitialAuth() {
        try {
            const token = localStorage.getItem('access_token');
            if (token) {
                // Vérifier la validité du token avec l'API
                const result = await this.api.validateToken();
                if (result.success) {
                    // Charger les données utilisateur depuis localStorage
                    const userData = localStorage.getItem('user_data');
                    this.currentUser = userData ? JSON.parse(userData) : result.user;
                    this.isAuthenticated = true;
                    this.showDashboard();
                    this.loadDashboardData();
                    return;
                }
            }
        } catch (error) {
            console.error('Erreur vérification token:', error);
            localStorage.removeItem('access_token');
        }
        
        // Si pas de token valide, afficher la connexion
        this.showLoginPage();
    }

    /**
     * Gérer la connexion
     */
    async handleLogin(e) {
        e.preventDefault();
        
        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value;
        const loginBtn = document.getElementById('loginBtn');
        const errorMessage = document.getElementById('errorMessage');

        // Validation des champs
        if (!email || !password) {
            this.ui.showNotification('Veuillez remplir tous les champs', 'error');
            return;
        }

        // Masquer les erreurs précédentes
        if (errorMessage) {
            errorMessage.style.display = 'none';
        }

        // État de chargement
        this.ui.setButtonLoading(loginBtn, true, 'Connexion...');

        try {
            const result = await this.api.login(email, password);
            
            if (result.success) {
                // Connexion réussie - stocker les données de session
                localStorage.setItem('access_token', result.data.token);
                localStorage.setItem('user_data', JSON.stringify(result.data.user));
                this.currentUser = result.data.user;
                this.isAuthenticated = true;
                
                // Notification de succès
                this.ui.showNotification('Connexion réussie !', 'success');
                
                // Afficher le dashboard
                this.showDashboard();
                
                // Charger les données du dashboard
                this.loadDashboardData();
                
                console.log('✅ Connexion réussie pour:', result.data.user.email);
            } else {
                throw new Error(result.message || 'Erreur de connexion');
            }
        } catch (error) {
            console.error('❌ Erreur connexion:', error);
            
            // Afficher l'erreur
            if (errorMessage) {
                errorMessage.textContent = error.message || 'Erreur de connexion';
                errorMessage.style.display = 'block';
            }
            
            this.ui.showNotification(error.message || 'Erreur de connexion', 'error');
        } finally {
            this.ui.setButtonLoading(loginBtn, false);
        }
    }

    /**
     * Gérer la déconnexion
     */
    async handleLogout() {
        try {
            // Appel API de déconnexion
            await this.api.logout();
        } catch (error) {
            console.error('❌ Erreur lors de la déconnexion:', error);
        } finally {
            // Nettoyer la session
            localStorage.removeItem('access_token');
            localStorage.removeItem('user_data');
            this.currentUser = null;
            this.isAuthenticated = false;
            
            // Notification
            this.ui.showNotification('Déconnexion réussie', 'info');
            
            // Afficher la page de connexion
            this.showLoginPage();
        }
    }

    /**
     * Ouvrir le modal de profil
     */
    openProfileModal() {
        const profileModal = document.getElementById('profileModal');
        if (profileModal) {
            this.populateProfileForm();
            profileModal.style.display = 'flex';
            
            // Focus sur le premier champ
            setTimeout(() => {
                const firstInput = profileModal.querySelector('input');
                if (firstInput) firstInput.focus();
            }, 100);
        }
    }

    /**
     * Fermer le modal de profil
     */
    closeProfileModal() {
        const profileModal = document.getElementById('profileModal');
        if (profileModal) {
            profileModal.style.display = 'none';
        }
    }

    /**
     * Remplir le formulaire de profil
     */
    populateProfileForm() {
        const user = this.currentUser;
        if (!user) return;

        const fields = {
            'profileNom': user.nom || '',
            'profilePrenom': user.prenom || '',
            'profileEmail': user.email || '',
            'profilePoste': user.poste || '',
            'profileTelephone': user.telephone || ''
        };

        Object.entries(fields).forEach(([id, value]) => {
            const field = document.getElementById(id);
            if (field) {
                field.value = value;
            }
        });
    }

    /**
     * Gérer la mise à jour du profil
     */
    async handleProfileUpdate(e) {
        e.preventDefault();
        
        const form = e.target;
        const submitBtn = form.querySelector('button[type="submit"]');
        
        // Récupérer les données du formulaire
        const formData = new FormData(form);
        const profileData = {
            nom: formData.get('nom'),
            prenom: formData.get('prenom'),
            poste: formData.get('poste'),
            telephone: formData.get('telephone')
        };

        // Vérifier le mot de passe si fourni
        const newPassword = formData.get('password');
        if (newPassword && newPassword.length > 0) {
            if (newPassword.length < 12) {
                this.ui.showNotification('Le mot de passe doit contenir au moins 12 caractères', 'error');
                return;
            }
            profileData.password = newPassword;
        }

        // État de chargement
        this.ui.setButtonLoading(submitBtn, true, 'Mise à jour...');

        try {
            const result = await this.api.updateProfile(profileData);
            
            if (result.success) {
                // Mettre à jour les données utilisateur
                this.currentUser = { ...this.currentUser, ...profileData };
                localStorage.setItem('user_data', JSON.stringify(this.currentUser));
                
                // Notification de succès
                this.ui.showNotification('Profil mis à jour avec succès !', 'success');
                
                // Fermer le modal
                this.closeProfileModal();
                
                // Mettre à jour l'interface
                this.updateUserInterface();
            } else {
                throw new Error(result.message || 'Erreur lors de la mise à jour');
            }
        } catch (error) {
            console.error('❌ Erreur mise à jour profil:', error);
            this.ui.showNotification(error.message || 'Erreur lors de la mise à jour', 'error');
        } finally {
            this.ui.setButtonLoading(submitBtn, false);
        }
    }

    /**
     * Supprimer le compte
     */
    async deleteAccount() {
        // Demander confirmation d'abord
        const confirmed = await this.ui.confirmAction(
            'Êtes-vous sûr de vouloir supprimer votre compte ? Cette action est irréversible.',
            'Suppression de compte'
        );

        if (!confirmed) return;

        // Demander le mot de passe pour confirmation
        const password = await this.ui.promptPassword(
            'Pour confirmer la suppression, veuillez saisir votre mot de passe :',
            'Confirmation par mot de passe'
        );

        if (!password) return;

        try {
            this.ui.showLoading('Suppression du compte...');
            
            const result = await this.api.deleteAccount(password);
            
            if (result.success) {
                this.ui.showNotification('Compte supprimé avec succès', 'success');
                
                // Déconnexion et redirection
                setTimeout(() => {
                    this.handleLogout();
                }, 2000);
            } else {
                throw new Error(result.message || 'Erreur lors de la suppression');
            }
        } catch (error) {
            console.error('❌ Erreur suppression compte:', error);
            this.ui.showNotification(error.message || 'Erreur lors de la suppression', 'error');
        } finally {
            this.ui.hideLoading();
        }
    }

    /**
     * Afficher le dashboard
     */
    showDashboard() {
        const loginPage = document.getElementById('loginPage');
        const dashboardPage = document.getElementById('dashboardPage');
        
        if (loginPage) loginPage.classList.remove('active');
        if (dashboardPage) dashboardPage.classList.add('active');
        
        this.updateUserInterface();
    }

    /**
     * Afficher la page de connexion
     */
    showLoginPage() {
        const loginPage = document.getElementById('loginPage');
        const dashboardPage = document.getElementById('dashboardPage');
        
        if (dashboardPage) dashboardPage.classList.remove('active');
        if (loginPage) loginPage.classList.add('active');
        
        this.clearLoginForm();
    }

    /**
     * Vider le formulaire de connexion
     */
    clearLoginForm() {
        const emailField = document.getElementById('email');
        const passwordField = document.getElementById('password');
        const errorMessage = document.getElementById('errorMessage');

        if (emailField) emailField.value = '';
        if (passwordField) passwordField.value = '';
        if (errorMessage) errorMessage.style.display = 'none';
    }

    /**
     * Mettre à jour l'interface utilisateur
     */
    updateUserInterface() {
        const user = this.currentUser;
        if (!user) return;

        // Mettre à jour le nom d'utilisateur
        const userNameElements = document.querySelectorAll('#userName, .user-name');
        userNameElements.forEach(element => {
            element.textContent = `${user.prenom} ${user.nom}`;
        });

        // Mettre à jour l'email
        const userEmailElements = document.querySelectorAll('.user-email');
        userEmailElements.forEach(element => {
            element.textContent = user.email;
        });

        // Mettre à jour le rôle
        const userRoleElements = document.querySelectorAll('#userRole, .user-role');
        userRoleElements.forEach(element => {
            element.textContent = this.formatRole(user.role);
        });
    }

    /**
     * Formater le rôle utilisateur
     */
    formatRole(role) {
        const roleMap = {
            'admin': 'Administrateur',
            'moderator': 'Modérateur',
            'reader': 'Lecteur'
        };
        return roleMap[role] || role;
    }

    /**
     * Charger les données du dashboard
     */
    async loadDashboardData() {
        // Utiliser l'instance globale du dashboard
        if (window.dashboard) {
            try {
                await window.dashboard.loadDashboardData();
            } catch (error) {
                console.error('❌ Erreur chargement données dashboard:', error);
            }
        } else {
            console.log('📊 Dashboard non disponible, chargement des données différé');
        }
    }
}
