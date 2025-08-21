/**
 * Service API centralisé pour VÆG CONFORMITÉ Back Office
 * Gestion robuste des erreurs et des requêtes
 */

class APIService {
    constructor() {
        this.API_BASE_URL = 'http://localhost:5000';
        this.retryAttempts = 3;
        this.retryDelay = 1000;
    }

    /**
     * Méthode générique pour toutes les requêtes API
     */
    async makeRequest(endpoint, options = {}) {
        const url = `${this.API_BASE_URL}${endpoint}`;
        const token = this.getToken();
        
        const defaultOptions = {
            headers: {
                'Content-Type': 'application/json',
                ...(token && { 'Authorization': `Bearer ${token}` }),
                ...options.headers
            },
            credentials: 'include',
            ...options
        };

        let lastError;
        
        for (let attempt = 1; attempt <= this.retryAttempts; attempt++) {
            try {
                const response = await fetch(url, defaultOptions);
                
                // Gestion des erreurs HTTP
                if (!response.ok) {
                    const errorData = await this.parseErrorResponse(response);
                    throw new Error(errorData.message || `HTTP ${response.status}: ${response.statusText}`);
                }
                
                // Succès
                const data = await response.json();
                return data;
                
            } catch (error) {
                lastError = error;
                
                // Si c'est la dernière tentative, on lance l'erreur
                if (attempt === this.retryAttempts) {
                    throw error;
                }
                
                // Attendre avant de réessayer
                await this.delay(this.retryDelay * attempt);
            }
        }
        
        throw lastError;
    }

    /**
     * Parser les réponses d'erreur
     */
    async parseErrorResponse(response) {
        try {
            const errorData = await response.json();
            return errorData;
        } catch {
            return { message: `Erreur ${response.status}: ${response.statusText}` };
        }
    }

    /**
     * Récupérer le token depuis le localStorage
     */
    getToken() {
        return localStorage.getItem('vaeg_token');
    }

    /**
     * Délai pour les retry
     */
    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    // ===== MÉTHODES AUTHENTIFICATION =====
    
    async login(email, password) {
        return this.makeRequest('/api/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, password })
        });
    }

    async logout() {
        return this.makeRequest('/api/auth/logout', {
            method: 'POST'
        });
    }

    async validateToken() {
        return this.makeRequest('/api/auth/validate', {
            method: 'GET'
        });
    }

    async getProfile() {
        return this.makeRequest('/api/auth/profile', {
            method: 'GET'
        });
    }

    async updateProfile(profileData) {
        return this.makeRequest('/api/auth/profile', {
            method: 'PUT',
            body: JSON.stringify(profileData)
        });
    }

    async deleteAccount(password) {
        return this.makeRequest('/api/auth/account/delete', {
            method: 'POST',
            body: JSON.stringify({ password })
        });
    }

    // ===== MÉTHODES ANALYTICS =====
    
    async getVisitorStats() {
        return this.makeRequest('/api/analytics/visitors', {
            method: 'GET'
        });
    }

    async getGeographicStats() {
        return this.makeRequest('/api/analytics/geographic', {
            method: 'GET'
        });
    }

    async getTrafficSources() {
        return this.makeRequest('/api/analytics/traffic', {
            method: 'GET'
        });
    }

    async getBehaviorStats() {
        return this.makeRequest('/api/analytics/behavior', {
            method: 'GET'
        });
    }

    async getPerformanceStats() {
        return this.makeRequest('/api/analytics/performance', {
            method: 'GET'
        });
    }

    async getTimeSeriesData() {
        return this.makeRequest('/api/analytics/timeseries', {
            method: 'GET'
        });
    }
}
