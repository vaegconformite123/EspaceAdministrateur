/**
 * Script d'inscription - VÆG CONFORMITÉ
 * Gestion du formulaire d'inscription et validation
 */

class RegisterManager {
    constructor() {
        this.form = document.getElementById('registerForm');
        this.submitBtn = document.getElementById('submitBtn');
        this.init();
    }

    init() {
        this.bindEvents();
        this.setupPasswordStrength();
        console.log('✅ Gestionnaire d\'inscription initialisé');
    }

    /**
     * Lier les événements
     */
    bindEvents() {
        // Soumission du formulaire
        this.form.addEventListener('submit', (e) => this.handleSubmit(e));

        // Validation en temps réel
        const inputs = this.form.querySelectorAll('input[required]');
        inputs.forEach(input => {
            input.addEventListener('blur', () => this.validateField(input));
            input.addEventListener('input', () => this.clearError(input));
        });

        // Validation du mot de passe
        const password = document.getElementById('password');
        const confirmPassword = document.getElementById('confirmPassword');
        
        password.addEventListener('input', () => {
            this.updatePasswordStrength();
            this.validatePasswordMatch();
        });
        
        confirmPassword.addEventListener('input', () => {
            this.validatePasswordMatch();
        });

        // Validation de l'email
        const email = document.getElementById('email');
        email.addEventListener('input', () => this.validateEmail());
    }

    /**
     * Gérer la soumission du formulaire
     */
    async handleSubmit(e) {
        e.preventDefault();
        
        if (!this.validateForm()) {
            this.showNotification('Veuillez corriger les erreurs dans le formulaire', 'error');
            return;
        }

        this.setLoading(true);

        try {
            const formData = this.getFormData();
            const result = await this.submitRegistration(formData);

            if (result.success) {
                this.showNotification('Compte créé avec succès ! Redirection...', 'success');
                setTimeout(() => {
                    window.location.href = 'index.html';
                }, 2000);
            } else {
                throw new Error(result.message || 'Erreur lors de la création du compte');
            }
        } catch (error) {
            console.error('❌ Erreur inscription:', error);
            this.showNotification(error.message || 'Erreur lors de la création du compte', 'error');
        } finally {
            this.setLoading(false);
        }
    }

    /**
     * Valider le formulaire complet
     */
    validateForm() {
        let isValid = true;

        // Valider tous les champs requis
        const requiredFields = this.form.querySelectorAll('input[required]');
        requiredFields.forEach(field => {
            if (!this.validateField(field)) {
                isValid = false;
            }
        });

        // Validations spéciales
        if (!this.validateEmail()) isValid = false;
        if (!this.validatePasswordMatch()) isValid = false;
        if (!this.validatePasswordStrength()) isValid = false;
        if (!this.validateTerms()) isValid = false;

        return isValid;
    }

    /**
     * Valider un champ individuel
     */
    validateField(field) {
        const value = field.value.trim();
        let isValid = true;
        let message = '';

        if (field.hasAttribute('required') && !value) {
            message = 'Ce champ est requis';
            isValid = false;
        } else {
            // Validations spécifiques par type
            switch (field.type) {
                case 'email':
                    if (value && !this.isValidEmail(value)) {
                        message = 'Format d\'email invalide';
                        isValid = false;
                    }
                    break;
                case 'tel':
                    if (value && !this.isValidPhone(value)) {
                        message = 'Format de téléphone invalide';
                        isValid = false;
                    }
                    break;
                case 'text':
                    if (field.id === 'firstName' || field.id === 'lastName') {
                        if (value && value.length < 2) {
                            message = 'Minimum 2 caractères';
                            isValid = false;
                        }
                    }
                    break;
            }
        }

        this.setFieldError(field, message);
        return isValid;
    }

    /**
     * Valider l'email
     */
    validateEmail() {
        const email = document.getElementById('email');
        const value = email.value.trim();
        
        if (!value) {
            this.setFieldError(email, 'L\'email est requis');
            return false;
        }
        
        if (!this.isValidEmail(value)) {
            this.setFieldError(email, 'Format d\'email invalide');
            return false;
        }

        this.clearError(email);
        return true;
    }

    /**
     * Valider la correspondance des mots de passe
     */
    validatePasswordMatch() {
        const password = document.getElementById('password');
        const confirmPassword = document.getElementById('confirmPassword');
        
        if (!password.value || !confirmPassword.value) {
            return false;
        }

        if (password.value !== confirmPassword.value) {
            this.setFieldError(confirmPassword, 'Les mots de passe ne correspondent pas');
            return false;
        }

        this.clearError(confirmPassword);
        return true;
    }

    /**
     * Valider la force du mot de passe
     */
    validatePasswordStrength() {
        const password = document.getElementById('password');
        const strength = this.calculatePasswordStrength(password.value);
        
        if (strength.score < 3) {
            this.setFieldError(password, 'Le mot de passe est trop faible');
            return false;
        }

        this.clearError(password);
        return true;
    }

    /**
     * Valider l'acceptation des conditions
     */
    validateTerms() {
        const terms = document.getElementById('terms');
        
        if (!terms.checked) {
            this.showNotification('Vous devez accepter les conditions d\'utilisation', 'error');
            return false;
        }

        return true;
    }

    /**
     * Configurer l'indicateur de force du mot de passe
     */
    setupPasswordStrength() {
        const password = document.getElementById('password');
        password.addEventListener('input', () => this.updatePasswordStrength());
    }

    /**
     * Mettre à jour l'indicateur de force du mot de passe
     */
    updatePasswordStrength() {
        const password = document.getElementById('password');
        const strengthElement = document.getElementById('passwordStrength');
        const strengthFill = strengthElement.querySelector('.strength-fill');
        const strengthText = strengthElement.querySelector('.strength-text');

        const strength = this.calculatePasswordStrength(password.value);
        
        // Mettre à jour la barre
        strengthFill.style.width = `${(strength.score / 4) * 100}%`;
        strengthFill.className = `strength-fill ${strength.class}`;
        
        // Mettre à jour le texte
        strengthText.textContent = strength.text;
        strengthText.className = `strength-text ${strength.class}`;
    }

    /**
     * Calculer la force du mot de passe
     */
    calculatePasswordStrength(password) {
        if (!password) {
            return { score: 0, text: 'Saisissez un mot de passe', class: '' };
        }

        let score = 0;
        const checks = {
            length: password.length >= 8,
            lowercase: /[a-z]/.test(password),
            uppercase: /[A-Z]/.test(password),
            numbers: /\d/.test(password),
            special: /[!@#$%^&*(),.?":{}|<>]/.test(password)
        };

        // Calculer le score
        if (checks.length) score++;
        if (checks.lowercase) score++;
        if (checks.uppercase) score++;
        if (checks.numbers) score++;
        if (checks.special) score++;

        // Bonus pour longueur
        if (password.length >= 12) score++;

        const levels = [
            { score: 0, text: 'Très faible', class: 'very-weak' },
            { score: 1, text: 'Faible', class: 'weak' },
            { score: 2, text: 'Faible', class: 'weak' },
            { score: 3, text: 'Moyen', class: 'medium' },
            { score: 4, text: 'Fort', class: 'strong' },
            { score: 5, text: 'Très fort', class: 'very-strong' },
            { score: 6, text: 'Excellent', class: 'excellent' }
        ];

        return levels[Math.min(score, 6)];
    }

    /**
     * Obtenir les données du formulaire
     */
    getFormData() {
        const formData = new FormData(this.form);
        const data = {};
        
        for (let [key, value] of formData.entries()) {
            data[key] = value;
        }

        // Nettoyer les données
        delete data.confirmPassword; // Ne pas envoyer la confirmation
        
        return data;
    }

    /**
     * Soumettre l'inscription
     */
    async submitRegistration(data) {
        // Simulation d'appel API
        return new Promise((resolve) => {
            setTimeout(() => {
                // Simuler une réponse d'API
                if (data.email === 'test@error.com') {
                    resolve({
                        success: false,
                        message: 'Cette adresse email est déjà utilisée'
                    });
                } else {
                    resolve({
                        success: true,
                        message: 'Compte créé avec succès'
                    });
                }
            }, 2000);
        });
    }

    /**
     * Définir l'état de chargement
     */
    setLoading(loading) {
        const btnText = this.submitBtn.querySelector('.btn-text');
        const btnLoader = this.submitBtn.querySelector('.btn-loader');
        
        if (loading) {
            btnText.style.display = 'none';
            btnLoader.style.display = 'inline-block';
            this.submitBtn.disabled = true;
        } else {
            btnText.style.display = 'inline-block';
            btnLoader.style.display = 'none';
            this.submitBtn.disabled = false;
        }
    }

    /**
     * Définir une erreur sur un champ
     */
    setFieldError(field, message) {
        const errorElement = document.getElementById(field.id + 'Error');
        if (errorElement) {
            errorElement.textContent = message;
            errorElement.style.display = message ? 'block' : 'none';
        }
        
        field.classList.toggle('error', !!message);
    }

    /**
     * Effacer l'erreur d'un champ
     */
    clearError(field) {
        this.setFieldError(field, '');
    }

    /**
     * Valider le format email
     */
    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    /**
     * Valider le format téléphone
     */
    isValidPhone(phone) {
        const phoneRegex = /^[\+]?[0-9\s\-\(\)]{8,15}$/;
        return phoneRegex.test(phone.replace(/\s/g, ''));
    }

    /**
     * Afficher une notification
     */
    showNotification(message, type = 'info') {
        const container = document.getElementById('notificationContainer');
        const notification = document.createElement('div');
        
        notification.className = `notification ${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <i class="fas fa-${this.getNotificationIcon(type)}"></i>
                <span>${message}</span>
                <button class="notification-close" onclick="this.parentElement.parentElement.remove()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        `;
        
        container.appendChild(notification);
        
        // Animation d'entrée
        setTimeout(() => notification.classList.add('show'), 100);
        
        // Suppression automatique
        setTimeout(() => {
            notification.classList.add('hide');
            setTimeout(() => notification.remove(), 300);
        }, 5000);
    }

    /**
     * Obtenir l'icône de notification
     */
    getNotificationIcon(type) {
        const icons = {
            success: 'check-circle',
            error: 'exclamation-circle',
            warning: 'exclamation-triangle',
            info: 'info-circle'
        };
        return icons[type] || 'info-circle';
    }
}

/**
 * Basculer la visibilité du mot de passe
 */
function togglePassword(fieldId) {
    const field = document.getElementById(fieldId);
    const icon = document.getElementById(fieldId + 'ToggleIcon');
    
    if (field.type === 'password') {
        field.type = 'text';
        icon.className = 'fas fa-eye-slash';
    } else {
        field.type = 'password';
        icon.className = 'fas fa-eye';
    }
}

// Initialiser l'application
document.addEventListener('DOMContentLoaded', () => {
    new RegisterManager();
});
