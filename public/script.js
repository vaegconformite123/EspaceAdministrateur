/**
 * Script principal - VÆG CONFORMITÉ Back Office
 * Gestion globale de l'application
 */

// Configuration globale
const APP_CONFIG = {
    API_BASE_URL: 'http://localhost:3000/api',
    VERSION: '1.0.0',
    DEBUG: true
};

/**
 * Utilitaires globaux
 */
class AppUtils {
    /**
     * Formater un nombre
     */
    static formatNumber(num) {
        if (num === null || num === undefined) return '-';
        return new Intl.NumberFormat('fr-FR').format(num);
    }

    /**
     * Formater une durée
     */
    static formatDuration(seconds) {
        if (!seconds) return '-';
        
        const hours = Math.floor(seconds / 3600);
        const minutes = Math.floor((seconds % 3600) / 60);
        const secs = seconds % 60;
        
        if (hours > 0) {
            return `${hours}h ${minutes}m`;
        } else if (minutes > 0) {
            return `${minutes}m ${secs}s`;
        } else {
            return `${secs}s`;
        }
    }

    /**
     * Formater un pourcentage
     */
    static formatPercentage(value) {
        if (value === null || value === undefined) return '-';
        return `${value.toFixed(1)}%`;
    }

    /**
     * Formater une date
     */
    static formatDate(date) {
        if (!date) return '-';
        return new Intl.DateTimeFormat('fr-FR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        }).format(new Date(date));
    }

    /**
     * Débouncer une fonction
     */
    static debounce(func, wait) {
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
     * Générer un ID unique
     */
    static generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    /**
     * Vérifier si un élément est visible
     */
    static isElementVisible(element) {
        const rect = element.getBoundingClientRect();
        return rect.top >= 0 && rect.left >= 0 && 
               rect.bottom <= window.innerHeight && 
               rect.right <= window.innerWidth;
    }

    /**
     * Faire défiler vers un élément
     */
    static scrollToElement(element, offset = 0) {
        const elementPosition = element.offsetTop - offset;
        window.scrollTo({
            top: elementPosition,
            behavior: 'smooth'
        });
    }
}

/**
 * Gestionnaire de stockage local
 */
class StorageManager {
    /**
     * Sauvegarder des données
     */
    static save(key, data) {
        try {
            const serialized = JSON.stringify(data);
            localStorage.setItem(key, serialized);
            return true;
        } catch (error) {
            console.error('Erreur sauvegarde localStorage:', error);
            return false;
        }
    }

    /**
     * Charger des données
     */
    static load(key, defaultValue = null) {
        try {
            const item = localStorage.getItem(key);
            return item ? JSON.parse(item) : defaultValue;
        } catch (error) {
            console.error('Erreur chargement localStorage:', error);
            return defaultValue;
        }
    }

    /**
     * Supprimer des données
     */
    static remove(key) {
        try {
            localStorage.removeItem(key);
            return true;
        } catch (error) {
            console.error('Erreur suppression localStorage:', error);
            return false;
        }
    }

    /**
     * Vider tout le stockage
     */
    static clear() {
        try {
            localStorage.clear();
            return true;
        } catch (error) {
            console.error('Erreur vidage localStorage:', error);
            return false;
        }
    }
}

/**
 * Gestionnaire d'événements globaux
 */
class EventManager {
    constructor() {
        this.listeners = new Map();
    }

    /**
     * Ajouter un écouteur d'événement
     */
    on(event, callback) {
        if (!this.listeners.has(event)) {
            this.listeners.set(event, []);
        }
        this.listeners.get(event).push(callback);
    }

    /**
     * Supprimer un écouteur d'événement
     */
    off(event, callback) {
        if (this.listeners.has(event)) {
            const callbacks = this.listeners.get(event);
            const index = callbacks.indexOf(callback);
            if (index > -1) {
                callbacks.splice(index, 1);
            }
        }
    }

    /**
     * Déclencher un événement
     */
    emit(event, data = null) {
        if (this.listeners.has(event)) {
            this.listeners.get(event).forEach(callback => {
                try {
                    callback(data);
                } catch (error) {
                    console.error(`Erreur dans l'écouteur d'événement ${event}:`, error);
                }
            });
        }
    }
}

/**
 * Gestionnaire de thème
 */
class ThemeManager {
    constructor() {
        this.currentTheme = this.loadTheme();
        this.applyTheme();
    }

    /**
     * Charger le thème sauvegardé
     */
    loadTheme() {
        return StorageManager.load('app-theme', 'light');
    }

    /**
     * Sauvegarder le thème
     */
    saveTheme(theme) {
        StorageManager.save('app-theme', theme);
    }

    /**
     * Appliquer le thème
     */
    applyTheme() {
        document.documentElement.setAttribute('data-theme', this.currentTheme);
    }

    /**
     * Basculer le thème
     */
    toggleTheme() {
        this.currentTheme = this.currentTheme === 'light' ? 'dark' : 'light';
        this.saveTheme(this.currentTheme);
        this.applyTheme();
        
        // Émettre un événement
        window.eventManager?.emit('theme-changed', this.currentTheme);
    }

    /**
     * Définir un thème spécifique
     */
    setTheme(theme) {
        if (['light', 'dark'].includes(theme)) {
            this.currentTheme = theme;
            this.saveTheme(theme);
            this.applyTheme();
            
            window.eventManager?.emit('theme-changed', theme);
        }
    }
}

/**
 * Gestionnaire de performance
 */
class PerformanceManager {
    constructor() {
        this.metrics = new Map();
        this.observers = new Map();
    }

    /**
     * Marquer le début d'une mesure
     */
    mark(name) {
        const startTime = performance.now();
        this.metrics.set(name, { startTime });
        
        if (APP_CONFIG.DEBUG) {
            console.log(`🚀 Performance: Début de "${name}"`);
        }
    }

    /**
     * Mesurer la durée depuis le marqueur
     */
    measure(name) {
        const metric = this.metrics.get(name);
        if (metric) {
            const duration = performance.now() - metric.startTime;
            metric.duration = duration;
            
            if (APP_CONFIG.DEBUG) {
                console.log(`⏱️ Performance: "${name}" terminé en ${duration.toFixed(2)}ms`);
            }
            
            return duration;
        }
        return null;
    }

    /**
     * Observer les éléments pour le lazy loading
     */
    observeLazyElements() {
        if ('IntersectionObserver' in window) {
            const lazyObserver = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        const element = entry.target;
                        
                        // Charger les images lazy
                        if (element.dataset.src) {
                            element.src = element.dataset.src;
                            element.removeAttribute('data-src');
                        }
                        
                        // Déclencher le chargement du contenu lazy
                        if (element.dataset.lazyLoad) {
                            window.eventManager?.emit('lazy-load', element);
                        }
                        
                        lazyObserver.unobserve(element);
                    }
                });
            }, { threshold: 0.1 });

            // Observer tous les éléments avec data-src ou data-lazy-load
            document.querySelectorAll('[data-src], [data-lazy-load]').forEach(el => {
                lazyObserver.observe(el);
            });
            
            this.observers.set('lazy', lazyObserver);
        }
    }

    /**
     * Nettoyer les observers
     */
    cleanup() {
        this.observers.forEach(observer => observer.disconnect());
        this.observers.clear();
    }
}

/**
 * Initialisation de l'application
 */
class AppInitializer {
    static async init() {
        try {
            console.log('🚀 Initialisation de l\'application VÆG CONFORMITÉ...');
            
            // Créer les gestionnaires globaux
            window.eventManager = new EventManager();
            window.themeManager = new ThemeManager();
            window.performanceManager = new PerformanceManager();
            
            // Configurer les gestionnaires d'erreurs globaux
            AppInitializer.setupErrorHandlers();
            
            // Initialiser les observers de performance
            window.performanceManager.observeLazyElements();
            
            // Écouter les événements de navigation
            AppInitializer.setupNavigationHandlers();
            
            // Initialiser les raccourcis clavier
            AppInitializer.setupKeyboardShortcuts();
            
            console.log('✅ Application initialisée avec succès');
            
            // Émettre l'événement d'initialisation
            window.eventManager.emit('app-initialized');
            
        } catch (error) {
            console.error('❌ Erreur lors de l\'initialisation:', error);
        }
    }

    /**
     * Configurer les gestionnaires d'erreurs
     */
    static setupErrorHandlers() {
        // Erreurs JavaScript non gérées
        window.addEventListener('error', (event) => {
            console.error('❌ Erreur JavaScript globale:', {
                message: event.message,
                filename: event.filename,
                lineno: event.lineno,
                colno: event.colno,
                error: event.error
            });
        });

        // Promesses rejetées non gérées
        window.addEventListener('unhandledrejection', (event) => {
            console.error('❌ Promesse rejetée non gérée:', event.reason);
        });
    }

    /**
     * Configurer les gestionnaires de navigation
     */
    static setupNavigationHandlers() {
        // Confirmer avant de quitter si des modifications non sauvegardées
        window.addEventListener('beforeunload', (event) => {
            if (window.hasUnsavedChanges) {
                event.preventDefault();
                event.returnValue = 'Vous avez des modifications non sauvegardées. Êtes-vous sûr de vouloir quitter ?';
                return event.returnValue;
            }
        });
    }

    /**
     * Configurer les raccourcis clavier
     */
    static setupKeyboardShortcuts() {
        document.addEventListener('keydown', (event) => {
            // Ctrl/Cmd + K pour la recherche
            if ((event.ctrlKey || event.metaKey) && event.key === 'k') {
                event.preventDefault();
                window.eventManager?.emit('show-search');
            }
            
            // Ctrl/Cmd + S pour sauvegarder
            if ((event.ctrlKey || event.metaKey) && event.key === 's') {
                if (window.hasUnsavedChanges) {
                    event.preventDefault();
                    window.eventManager?.emit('save-request');
                }
            }
            
            // Échap pour fermer les modales
            if (event.key === 'Escape') {
                window.eventManager?.emit('close-modals');
            }
        });
    }
}

// Exposer les utilitaires globalement
window.AppUtils = AppUtils;
window.StorageManager = StorageManager;

// Initialiser l'application quand le DOM est prêt
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', AppInitializer.init);
} else {
    AppInitializer.init();
}
