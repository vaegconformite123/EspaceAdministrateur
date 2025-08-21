/**
 * Application principale - VÆG CONFORMITÉ Back Office
 * Point d'entrée de l'application
 */

/**
 * Classe principale de l'application
 */
class VaegApp {
    constructor() {
        this.version = '1.0.0';
        this.isInitialized = false;
        this.modules = new Map();
        this.config = {
            apiBaseUrl: 'http://localhost:3000/api',
            debug: true,
            autoSave: true,
            autoSaveInterval: 30000 // 30 secondes
        };
        
        this.init();
    }

    /**
     * Initialiser l'application
     */
    async init() {
        try {
            console.log(`🚀 Initialisation VÆG CONFORMITÉ v${this.version}`);
            
            // Vérifier les prérequis
            await this.checkPrerequisites();
            
            // Charger la configuration
            await this.loadConfiguration();
            
            // Initialiser les modules core
            await this.initializeCoreModules();
            
            // Configurer l'interface utilisateur
            this.setupUI();
            
            // Démarrer les services
            this.startServices();
            
            // Marquer comme initialisé
            this.isInitialized = true;
            
            console.log('✅ Application VÆG CONFORMITÉ initialisée avec succès');
            
            // Émettre l'événement d'initialisation
            this.emit('app:initialized');
            
        } catch (error) {
            console.error('❌ Erreur lors de l\'initialisation:', error);
            this.handleInitializationError(error);
        }
    }

    /**
     * Vérifier les prérequis
     */
    async checkPrerequisites() {
        // Vérifier le support du localStorage
        if (!window.localStorage) {
            throw new Error('LocalStorage non supporté');
        }

        // Vérifier le support des modules ES6
        if (!window.Promise) {
            throw new Error('Promises non supportées');
        }

        // Vérifier la connectivité réseau
        if (!navigator.onLine) {
            console.warn('⚠️ Application démarrée hors ligne');
        }
    }

    /**
     * Charger la configuration
     */
    async loadConfiguration() {
        try {
            // Charger la configuration depuis le localStorage
            const savedConfig = localStorage.getItem('vaeg-config');
            if (savedConfig) {
                const parsedConfig = JSON.parse(savedConfig);
                this.config = { ...this.config, ...parsedConfig };
            }
        } catch (error) {
            console.warn('⚠️ Impossible de charger la configuration sauvegardée');
        }
    }

    /**
     * Initialiser les modules core
     */
    async initializeCoreModules() {
        const coreModules = [
            'auth',
            'api',
            'ui',
            'dashboard'
        ];

        for (const moduleName of coreModules) {
            try {
                await this.loadModule(moduleName);
            } catch (error) {
                console.error(`❌ Erreur chargement module ${moduleName}:`, error);
            }
        }
    }

    /**
     * Charger un module
     */
    async loadModule(moduleName) {
        if (this.modules.has(moduleName)) {
            return this.modules.get(moduleName);
        }

        let module;
        
        switch (moduleName) {
            case 'auth':
                // Le module d'authentification sera chargé dynamiquement
                module = await this.loadAuthModule();
                break;
            case 'api':
                // Le module API sera chargé dynamiquement
                module = await this.loadApiModule();
                break;
            case 'ui':
                // Le module UI sera chargé dynamiquement
                module = await this.loadUIModule();
                break;
            case 'dashboard':
                // Le module dashboard sera chargé dynamiquement
                module = await this.loadDashboardModule();
                break;
            default:
                throw new Error(`Module inconnu: ${moduleName}`);
        }

        this.modules.set(moduleName, module);
        return module;
    }

    /**
     * Charger le module d'authentification
     */
    async loadAuthModule() {
        // Simuler le chargement du module
        return {
            name: 'auth',
            version: '1.0.0',
            initialized: true
        };
    }

    /**
     * Charger le module API
     */
    async loadApiModule() {
        return {
            name: 'api',
            version: '1.0.0',
            initialized: true
        };
    }

    /**
     * Charger le module UI
     */
    async loadUIModule() {
        return {
            name: 'ui',
            version: '1.0.0',
            initialized: true
        };
    }

    /**
     * Charger le module dashboard
     */
    async loadDashboardModule() {
        return {
            name: 'dashboard',
            version: '1.0.0',
            initialized: true
        };
    }

    /**
     * Configurer l'interface utilisateur
     */
    setupUI() {
        // Ajouter les classes CSS pour l'état de l'application
        document.body.classList.add('vaeg-app');
        document.body.classList.add('vaeg-initialized');

        // Configurer les gestionnaires d'événements globaux
        this.setupGlobalEventHandlers();

        // Initialiser les composants UI communs
        this.initializeCommonUI();
    }

    /**
     * Configurer les gestionnaires d'événements globaux
     */
    setupGlobalEventHandlers() {
        // Gestionnaire de redimensionnement
        window.addEventListener('resize', this.debounce(() => {
            this.emit('app:resize', {
                width: window.innerWidth,
                height: window.innerHeight
            });
        }, 250));

        // Gestionnaire de changement de connectivité
        window.addEventListener('online', () => {
            this.emit('app:online');
            console.log('🌐 Connexion rétablie');
        });

        window.addEventListener('offline', () => {
            this.emit('app:offline');
            console.log('📡 Connexion perdue');
        });

        // Gestionnaire de visibilité de la page
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                this.emit('app:hidden');
            } else {
                this.emit('app:visible');
            }
        });
    }

    /**
     * Initialiser les composants UI communs
     */
    initializeCommonUI() {
        // Initialiser les tooltips
        this.initializeTooltips();
        
        // Initialiser les modales
        this.initializeModals();
        
        // Initialiser les notifications
        this.initializeNotifications();
    }

    /**
     * Initialiser les tooltips
     */
    initializeTooltips() {
        const tooltipElements = document.querySelectorAll('[data-tooltip]');
        tooltipElements.forEach(element => {
            element.addEventListener('mouseenter', this.showTooltip.bind(this));
            element.addEventListener('mouseleave', this.hideTooltip.bind(this));
        });
    }

    /**
     * Initialiser les modales
     */
    initializeModals() {
        // Fermer les modales avec Échap
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeAllModals();
            }
        });
    }

    /**
     * Initialiser les notifications
     */
    initializeNotifications() {
        // Créer le conteneur de notifications s'il n'existe pas
        if (!document.querySelector('.notification-container')) {
            const container = document.createElement('div');
            container.className = 'notification-container';
            document.body.appendChild(container);
        }
    }

    /**
     * Démarrer les services
     */
    startServices() {
        // Démarrer l'auto-sauvegarde si activée
        if (this.config.autoSave) {
            this.startAutoSave();
        }

        // Démarrer la synchronisation des données
        this.startDataSync();

        // Démarrer le monitoring des performances
        this.startPerformanceMonitoring();
    }

    /**
     * Démarrer l'auto-sauvegarde
     */
    startAutoSave() {
        setInterval(() => {
            if (window.hasUnsavedChanges) {
                this.emit('app:auto-save');
            }
        }, this.config.autoSaveInterval);
    }

    /**
     * Démarrer la synchronisation des données
     */
    startDataSync() {
        // Synchroniser toutes les 5 minutes
        setInterval(() => {
            this.emit('app:sync-data');
        }, 300000);
    }

    /**
     * Démarrer le monitoring des performances
     */
    startPerformanceMonitoring() {
        // Observer les performances
        if ('PerformanceObserver' in window) {
            const observer = new PerformanceObserver((list) => {
                list.getEntries().forEach(entry => {
                    if (this.config.debug) {
                        console.log(`⏱️ Performance: ${entry.name} - ${entry.duration.toFixed(2)}ms`);
                    }
                });
            });
            
            observer.observe({ entryTypes: ['measure', 'navigation'] });
        }
    }

    /**
     * Gérer les erreurs d'initialisation
     */
    handleInitializationError(error) {
        // Afficher un message d'erreur à l'utilisateur
        const errorContainer = document.createElement('div');
        errorContainer.className = 'app-error-container';
        errorContainer.innerHTML = `
            <div class="app-error">
                <h2>Erreur d'initialisation</h2>
                <p>Une erreur est survenue lors du chargement de l'application.</p>
                <details>
                    <summary>Détails techniques</summary>
                    <pre>${error.stack || error.message}</pre>
                </details>
                <button onclick="location.reload()">Recharger la page</button>
            </div>
        `;
        
        document.body.appendChild(errorContainer);
    }

    /**
     * Émettre un événement
     */
    emit(eventName, data = null) {
        const event = new CustomEvent(eventName, { detail: data });
        window.dispatchEvent(event);
    }

    /**
     * Écouter un événement
     */
    on(eventName, callback) {
        window.addEventListener(eventName, callback);
    }

    /**
     * Débouncer une fonction
     */
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    /**
     * Afficher un tooltip
     */
    showTooltip(event) {
        const element = event.target;
        const text = element.dataset.tooltip;
        
        if (!text) return;

        const tooltip = document.createElement('div');
        tooltip.className = 'tooltip';
        tooltip.textContent = text;
        tooltip.id = 'active-tooltip';
        
        document.body.appendChild(tooltip);
        
        // Positionner le tooltip
        const rect = element.getBoundingClientRect();
        tooltip.style.left = rect.left + (rect.width / 2) - (tooltip.offsetWidth / 2) + 'px';
        tooltip.style.top = rect.top - tooltip.offsetHeight - 10 + 'px';
    }

    /**
     * Masquer un tooltip
     */
    hideTooltip() {
        const tooltip = document.getElementById('active-tooltip');
        if (tooltip) {
            tooltip.remove();
        }
    }

    /**
     * Fermer toutes les modales
     */
    closeAllModals() {
        const modals = document.querySelectorAll('.modal.show');
        modals.forEach(modal => {
            modal.classList.remove('show');
        });
    }

    /**
     * Obtenir un module
     */
    getModule(name) {
        return this.modules.get(name);
    }

    /**
     * Vérifier si l'application est initialisée
     */
    isReady() {
        return this.isInitialized;
    }

    /**
     * Obtenir la version de l'application
     */
    getVersion() {
        return this.version;
    }

    /**
     * Obtenir la configuration
     */
    getConfig() {
        return { ...this.config };
    }

    /**
     * Mettre à jour la configuration
     */
    updateConfig(newConfig) {
        this.config = { ...this.config, ...newConfig };
        
        // Sauvegarder dans localStorage
        try {
            localStorage.setItem('vaeg-config', JSON.stringify(this.config));
        } catch (error) {
            console.warn('⚠️ Impossible de sauvegarder la configuration');
        }
        
        this.emit('app:config-updated', this.config);
    }
}

// Styles CSS pour les erreurs d'initialisation
const errorStyles = `
    .app-error-container {
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.8);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 10000;
    }
    
    .app-error {
        background: white;
        padding: 2rem;
        border-radius: 8px;
        max-width: 500px;
        text-align: center;
    }
    
    .app-error h2 {
        color: #dc3545;
        margin-bottom: 1rem;
    }
    
    .app-error details {
        margin: 1rem 0;
        text-align: left;
    }
    
    .app-error pre {
        background: #f8f9fa;
        padding: 1rem;
        border-radius: 4px;
        font-size: 0.875rem;
        overflow: auto;
        max-height: 200px;
    }
    
    .app-error button {
        background: #007bff;
        color: white;
        border: none;
        padding: 0.75rem 1.5rem;
        border-radius: 4px;
        cursor: pointer;
        font-size: 1rem;
    }
    
    .tooltip {
        position: absolute;
        background: #333;
        color: white;
        padding: 0.5rem;
        border-radius: 4px;
        font-size: 0.875rem;
        z-index: 1000;
        pointer-events: none;
    }
`;

// Injecter les styles
const styleSheet = document.createElement('style');
styleSheet.textContent = errorStyles;
document.head.appendChild(styleSheet);

// Créer l'instance globale de l'application
window.VaegApp = VaegApp;

// Initialiser l'application
document.addEventListener('DOMContentLoaded', () => {
    window.vaegApp = new VaegApp();
});
