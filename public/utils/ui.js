/**
 * Service UI pour VÆG CONFORMITÉ Back Office
 * Gestion des notifications, loading states et feedback utilisateur
 */

class UIService {
    constructor() {
        this.notificationContainer = null;
        this.loadingOverlay = null;
        this.init();
    }

    /**
     * Initialisation du service UI
     */
    init() {
        this.createNotificationContainer();
        this.createLoadingOverlay();
        
        // S'assurer que l'overlay est caché au démarrage
        this.hideLoading();
    }

    /**
     * Créer le conteneur de notifications
     */
    createNotificationContainer() {
        this.notificationContainer = document.createElement('div');
        this.notificationContainer.id = 'notification-container';
        this.notificationContainer.className = 'notification-container';
        document.body.appendChild(this.notificationContainer);
    }

    /**
     * Créer l'overlay de chargement
     */
    createLoadingOverlay() {
        this.loadingOverlay = document.createElement('div');
        this.loadingOverlay.id = 'loading-overlay';
        this.loadingOverlay.className = 'loading-overlay';
        this.loadingOverlay.innerHTML = `
            <div class="loading-spinner">
                <div class="spinner"></div>
                <p>Chargement...</p>
            </div>
        `;
        document.body.appendChild(this.loadingOverlay);
    }

    /**
     * Afficher une notification
     */
    showNotification(message, type = 'info', duration = 5000) {
        if (!this.notificationContainer) return;

        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <i class="fas fa-${this.getIconForType(type)}"></i>
                <span>${message}</span>
                <button class="notification-close" onclick="this.parentElement.parentElement.remove()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        `;

        this.notificationContainer.appendChild(notification);

        // Animation d'entrée
        setTimeout(() => {
            notification.classList.add('show');
        }, 100);

        // Auto-suppression
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, duration);
    }

    /**
     * Obtenir l'icône pour le type de notification
     */
    getIconForType(type) {
        switch (type) {
            case 'success': return 'check-circle';
            case 'error': return 'exclamation-circle';
            case 'warning': return 'exclamation-triangle';
            case 'info': return 'info-circle';
            default: return 'info-circle';
        }
    }

    /**
     * Afficher l'overlay de chargement
     */
    showLoading(message = 'Chargement...') {
        if (this.loadingOverlay) {
            this.loadingOverlay.querySelector('p').textContent = message;
            this.loadingOverlay.style.display = 'flex';
            this.loadingOverlay.classList.add('show');
        }
    }

    /**
     * Masquer l'overlay de chargement
     */
    hideLoading() {
        if (this.loadingOverlay) {
            this.loadingOverlay.classList.remove('show');
            this.loadingOverlay.style.display = 'none';
        }
    }

    /**
     * Gérer l'état de chargement d'un bouton
     */
    setButtonLoading(button, isLoading, loadingText = 'Chargement...') {
        if (!button) return;

        const originalText = button.textContent;
        const originalHTML = button.innerHTML;

        if (isLoading) {
            button.disabled = true;
            button.classList.add('loading');
            button.dataset.originalContent = originalHTML;
            button.innerHTML = `
                <i class="fas fa-spinner fa-spin"></i>
                <span>${loadingText}</span>
            `;
        } else {
            button.disabled = false;
            button.classList.remove('loading');
            if (button.dataset.originalContent) {
                button.innerHTML = button.dataset.originalContent;
                delete button.dataset.originalContent;
            }
        }
    }

    /**
     * Afficher une erreur dans un conteneur
     */
    showError(container, message, retryCallback = null) {
        if (!container) return;

        const errorHtml = `
            <div class="error-message">
                <i class="fas fa-exclamation-triangle"></i>
                <p>${message}</p>
                ${retryCallback ? `
                    <button class="btn-retry" onclick="(${retryCallback.toString()})()">
                        <i class="fas fa-redo"></i> Réessayer
                    </button>
                ` : ''}
            </div>
        `;

        container.innerHTML = errorHtml;
    }

    /**
     * Afficher un état de chargement dans un conteneur
     */
    showLoadingState(container, message = 'Chargement...') {
        if (!container) return;

        const loadingHtml = `
            <div class="loading-state">
                <div class="loading-spinner">
                    <div class="spinner"></div>
                </div>
                <p>${message}</p>
            </div>
        `;

        container.innerHTML = loadingHtml;
    }

    /**
     * Afficher un état vide dans un conteneur
     */
    showEmptyState(container, message = 'Aucune donnée disponible', icon = 'inbox') {
        if (!container) return;

        const emptyHtml = `
            <div class="empty-state">
                <i class="fas fa-${icon}"></i>
                <p>${message}</p>
            </div>
        `;

        container.innerHTML = emptyHtml;
    }

    /**
     * Confirmer une action
     */
    async confirmAction(message, title = 'Confirmation') {
        return new Promise((resolve) => {
            const modal = document.createElement('div');
            modal.className = 'confirm-modal';
            modal.innerHTML = `
                <div class="confirm-content">
                    <h3>${title}</h3>
                    <p>${message}</p>
                    <div class="confirm-actions">
                        <button class="btn-secondary" data-action="cancel">
                            Annuler
                        </button>
                        <button class="btn-danger" data-action="confirm">
                            Confirmer
                        </button>
                    </div>
                </div>
            `;

            // Gérer les clics sur les boutons
            modal.addEventListener('click', (e) => {
                const action = e.target.getAttribute('data-action');
                if (action === 'cancel') {
                    modal.remove();
                    resolve(false);
                } else if (action === 'confirm') {
                    modal.remove();
                    resolve(true);
                }
            });

            // Fermer en cliquant sur le fond
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    modal.remove();
                    resolve(false);
                }
            });

            document.body.appendChild(modal);
            
            // Focus sur le premier bouton
            setTimeout(() => {
                modal.querySelector('.btn-secondary').focus();
            }, 100);
        });
    }

    /**
     * Demander un mot de passe
     */
    async promptPassword(message, title = 'Mot de passe requis') {
        return new Promise((resolve) => {
            const modal = document.createElement('div');
            modal.className = 'prompt-modal';
            modal.innerHTML = `
                <div class="prompt-content">
                    <h3>${title}</h3>
                    <p>${message}</p>
                    <div class="prompt-input">
                        <input type="password" id="passwordInput" placeholder="Saisissez votre mot de passe" autocomplete="current-password">
                    </div>
                    <div class="prompt-actions">
                        <button class="btn-secondary" data-action="cancel">
                            Annuler
                        </button>
                        <button class="btn-primary" data-action="confirm">
                            Confirmer
                        </button>
                    </div>
                </div>
            `;

            // Gérer les clics sur les boutons
            modal.addEventListener('click', (e) => {
                const action = e.target.getAttribute('data-action');
                const passwordInput = modal.querySelector('#passwordInput');
                
                if (action === 'cancel') {
                    modal.remove();
                    resolve(null);
                } else if (action === 'confirm') {
                    const password = passwordInput.value.trim();
                    if (password) {
                        modal.remove();
                        resolve(password);
                    } else {
                        passwordInput.focus();
                        passwordInput.style.borderColor = 'var(--vaeg-danger)';
                    }
                }
            });

            // Gérer la touche Entrée
            modal.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') {
                    const confirmBtn = modal.querySelector('[data-action="confirm"]');
                    confirmBtn.click();
                }
            });

            // Fermer en cliquant sur le fond
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    modal.remove();
                    resolve(null);
                }
            });

            document.body.appendChild(modal);
            
            // Focus sur le champ de mot de passe
            setTimeout(() => {
                modal.querySelector('#passwordInput').focus();
            }, 100);
        });
    }

    /**
     * Formater un nombre
     */
    formatNumber(num) {
        if (num === null || num === undefined) return '-';
        
        if (num >= 1000000) {
            return (num / 1000000).toFixed(1) + 'M';
        } else if (num >= 1000) {
            return (num / 1000).toFixed(1) + 'k';
        }
        return num.toLocaleString();
    }

    /**
     * Formater un pourcentage
     */
    formatPercentage(value, decimals = 1) {
        if (value === null || value === undefined) return '-';
        return `${value.toFixed(decimals)}%`;
    }

    /**
     * Formater une durée
     */
    formatDuration(seconds) {
        if (seconds === null || seconds === undefined) return '-';
        
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;
        
        if (minutes === 0) {
            return `${remainingSeconds}s`;
        }
        
        return `${minutes}m ${remainingSeconds}s`;
    }

    /**
     * Forcer l'arrêt de tous les chargements
     */
    clearAllLoading() {
        // Masquer l'overlay de chargement
        this.hideLoading();
        
        // Nettoyer tous les boutons en chargement
        const loadingButtons = document.querySelectorAll('button.loading');
        loadingButtons.forEach(button => {
            this.setButtonLoading(button, false);
        });
        
        console.log('🧹 Tous les indicateurs de chargement ont été nettoyés');
    }

    /**
     * Nettoyer lors de la destruction
     */
    destroy() {
        this.clearAllLoading();
        if (this.notificationContainer) {
            this.notificationContainer.remove();
        }
        if (this.loadingOverlay) {
            this.loadingOverlay.remove();
        }
    }
}
