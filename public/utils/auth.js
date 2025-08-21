/**
 * Service d'authentification pour VÆG CONFORMITÉ Back Office
 * Gestion des sessions et persistance des données
 */

export class AuthService {
    constructor() {
        this.currentUser = null;
        this.token = null;
        this.isAuthenticated = false;
        this.sessionCheckInterval = null;
        
        this.init();
    }

    /**
     * Initialisation du service d'authentification
     */
    init() {
        this.restoreSession();
        this.startSessionMonitoring();
    }

    /**
     * Restaurer la session depuis le localStorage
     */
    restoreSession() {
        try {
            const savedToken = localStorage.getItem('vaeg_token');
            const savedUser = localStorage.getItem('vaeg_user');
            
            // Vérifier que les données existent et sont valides
            if (savedToken && savedUser && savedUser !== 'null' && savedUser !== 'undefined') {
                try {
                    this.currentUser = JSON.parse(savedUser);
                    // Vérifier que l'utilisateur a les propriétés requises
                    if (this.currentUser && this.currentUser.email) {
                        this.token = savedToken;
                        this.isAuthenticated = true;
                        console.log('🔄 Session restaurée pour:', this.currentUser.email);
                    } else {
                        console.log('⚠️ Données utilisateur invalides, session non restaurée');
                        this.clearSession();
                    }
                } catch (parseError) {
                    console.log('⚠️ Erreur parsing JSON utilisateur, session non restaurée');
                    this.clearSession();
                }
            } else {
                console.log('ℹ️ Aucune session sauvegardée trouvée');
            }
        } catch (error) {
            console.error('❌ Erreur restauration session:', error);
            this.clearSession();
        }
    }

    /**
     * Démarrer la surveillance de session
     */
    startSessionMonitoring() {
        // Vérifier la validité du token toutes les 5 minutes
        this.sessionCheckInterval = setInterval(() => {
            if (this.isAuthenticated) {
                this.validateSession();
            }
        }, 5 * 60 * 1000);
    }

    /**
     * Arrêter la surveillance de session
     */
    stopSessionMonitoring() {
        if (this.sessionCheckInterval) {
            clearInterval(this.sessionCheckInterval);
            this.sessionCheckInterval = null;
        }
    }

    /**
     * Valider la session en cours
     */
    async validateSession() {
        if (!this.token) {
            this.clearSession();
            return false;
        }

        try {
            // La validation sera faite par l'API service
            return true;
        } catch (error) {
            console.error('❌ Session invalide:', error);
            this.clearSession();
            return false;
        }
    }

    /**
     * Définir la session utilisateur
     */
    setSession(token, user) {
        this.token = token;
        this.currentUser = user;
        this.isAuthenticated = true;
        
        // Sauvegarder en localStorage
        localStorage.setItem('vaeg_token', token);
        localStorage.setItem('vaeg_user', JSON.stringify(user));
        
        console.log('✅ Session établie pour:', user.email);
    }

    /**
     * Effacer la session
     */
    clearSession() {
        this.token = null;
        this.currentUser = null;
        this.isAuthenticated = false;
        
        // Nettoyer le localStorage
        localStorage.removeItem('vaeg_token');
        localStorage.removeItem('vaeg_user');
        
        console.log('🗑️ Session effacée');
    }

    /**
     * Vérifier si l'utilisateur est connecté
     */
    isLoggedIn() {
        return this.isAuthenticated && this.token && this.currentUser;
    }

    /**
     * Obtenir le token actuel
     */
    getToken() {
        return this.token;
    }

    /**
     * Obtenir l'utilisateur actuel
     */
    getCurrentUser() {
        return this.currentUser;
    }

    /**
     * Vérifier les permissions de l'utilisateur
     */
    hasPermission(permission) {
        if (!this.currentUser) return false;
        
        const role = this.currentUser.role;
        
        switch (permission) {
            case 'admin':
                return role === 'admin';
            case 'moderator':
                return role === 'admin' || role === 'moderator';
            case 'read':
                return role === 'admin' || role === 'moderator' || role === 'reader';
            default:
                return false;
        }
    }

    /**
     * Mettre à jour les données utilisateur
     */
    updateUserData(userData) {
        if (this.currentUser) {
            this.currentUser = { ...this.currentUser, ...userData };
            localStorage.setItem('vaeg_user', JSON.stringify(this.currentUser));
        }
    }

    /**
     * Nettoyer lors de la destruction
     */
    destroy() {
        this.stopSessionMonitoring();
        this.clearSession();
    }
}
