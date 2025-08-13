class VaegRegistration {
    constructor() {
        this.form = document.getElementById('registerForm');
        this.submitBtn = document.getElementById('submitBtn');
        this.successMessage = document.getElementById('successMessage');
        this.errorMessage = document.getElementById('errorMessage');
        this.passwordInput = document.getElementById('password');
        this.confirmPasswordInput = document.getElementById('confirm_password');
        
        // Configuration de l'API backend séparée
        this.API_BASE_URL = 'http://localhost:5000';
        
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.setupPasswordStrength();
        this.setupPasswordToggles();
        this.setupFormValidation();
    }

    setupEventListeners() {
        // Soumission du formulaire
        this.form.addEventListener('submit', (e) => this.handleSubmit(e));
        
        // Validation en temps réel
        const inputs = this.form.querySelectorAll('input, select');
        inputs.forEach(input => {
            input.addEventListener('blur', () => this.validateField(input));
            input.addEventListener('input', () => this.clearFieldError(input));
        });

        // Validation des mots de passe
        this.confirmPasswordInput.addEventListener('input', () => this.validatePasswordMatch());
    }

    setupPasswordStrength() {
        const strengthBar = document.querySelector('.strength-fill');
        const strengthText = document.querySelector('.strength-text');

        this.passwordInput.addEventListener('input', (e) => {
            const password = e.target.value;
            const strength = this.calculatePasswordStrength(password);
            
            strengthBar.className = 'strength-fill';
            
            if (password.length === 0) {
                strengthText.textContent = 'Force du mot de passe';
                return;
            }

            if (strength < 2) {
                strengthBar.classList.add('weak');
                strengthText.textContent = 'Faible';
            } else if (strength < 3) {
                strengthBar.classList.add('fair');
                strengthText.textContent = 'Moyen';
            } else if (strength < 4) {
                strengthBar.classList.add('good');
                strengthText.textContent = 'Bon';
            } else {
                strengthBar.classList.add('strong');
                strengthText.textContent = 'Très fort';
            }
        });
    }

    calculatePasswordStrength(password) {
        let strength = 0;
        
        // Longueur
        if (password.length >= 8) strength++;
        if (password.length >= 12) strength++;
        
        // Caractères
        if (/[a-z]/.test(password)) strength++;
        if (/[A-Z]/.test(password)) strength++;
        if (/[0-9]/.test(password)) strength++;
        if (/[^A-Za-z0-9]/.test(password)) strength++;
        
        return Math.min(strength, 4);
    }

    setupPasswordToggles() {
        const toggleButtons = document.querySelectorAll('.toggle-password');
        
        toggleButtons.forEach(button => {
            button.addEventListener('click', () => {
                const targetId = button.getAttribute('data-target');
                const targetInput = document.getElementById(targetId);
                const icon = button.querySelector('i');
                
                if (targetInput.type === 'password') {
                    targetInput.type = 'text';
                    icon.className = 'fas fa-eye-slash';
                } else {
                    targetInput.type = 'password';
                    icon.className = 'fas fa-eye';
                }
            });
        });
    }

    setupFormValidation() {
        // Validation email en temps réel
        const emailInput = document.getElementById('email');
        emailInput.addEventListener('input', () => {
            const email = emailInput.value;
            if (email && !this.isValidEmail(email)) {
                this.showFieldError('email', 'Format d\'email invalide');
            }
        });

        // Validation téléphone
        const phoneInput = document.getElementById('telephone');
        phoneInput.addEventListener('input', (e) => {
            let value = e.target.value.replace(/[^\d+\-\s\(\)]/g, '');
            e.target.value = value;
        });
    }

    async handleSubmit(e) {
        e.preventDefault();
        
        if (!this.validateForm()) {
            return;
        }
        
        this.setLoading(true);
        this.hideMessages();
        
        try {
            const formData = new FormData(this.form);
            const userData = {
                email: formData.get('email'),
                password: formData.get('password'),
                confirm_password: formData.get('confirm_password'),
                nom: formData.get('nom'),
                prenom: formData.get('prenom'),
                poste: formData.get('poste'),
                telephone: formData.get('telephone'),
                role: formData.get('role')
            };
            
            const response = await fetch(`${this.API_BASE_URL}/api/auth/register`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(userData)
            });
            
            const data = await response.json();
            
            if (data.success) {
                this.showSuccess('Compte créé avec succès ! Redirection vers la page de connexion...');
                this.form.reset();
                
                // Rediriger vers la page de connexion après 2 secondes
                setTimeout(() => {
                    window.location.href = 'index.html';
                }, 2000);
            } else {
                this.showError(data.message || 'Erreur lors de la création du compte');
            }
        } catch (error) {
            console.error('Erreur inscription:', error);
            this.showError('Erreur de connexion au serveur. Vérifiez que le backend est démarré.');
        } finally {
            this.setLoading(false);
        }
    }

    validateForm() {
        let isValid = true;
        
        // Vérifier tous les champs requis
        const requiredFields = [
            'prenom', 'nom', 'email', 'poste', 'role', 'password', 'confirm_password'
        ];

        requiredFields.forEach(fieldName => {
            const field = document.getElementById(fieldName);
            if (!this.validateField(field)) {
                isValid = false;
            }
        });

        // Vérifier les mots de passe
        if (!this.validatePasswordMatch()) {
            isValid = false;
        }

        // Vérifier les conditions
        const termsCheckbox = document.getElementById('terms');
        if (!termsCheckbox.checked) {
            this.showError('Vous devez accepter les conditions d\'utilisation');
            isValid = false;
        }

        return isValid;
    }

    validateField(field) {
        const value = field.value.trim();
        const fieldName = field.name;
        
        this.clearFieldError(field);

        // Champs requis
        if (field.required && !value) {
            this.showFieldError(fieldName, 'Ce champ est requis');
            return false;
        }

        // Validations spécifiques
        switch (fieldName) {
            case 'email':
                if (value && !this.isValidEmail(value)) {
                    this.showFieldError(fieldName, 'Format d\'email invalide');
                    return false;
                }
                break;
                
            case 'password':
                if (value && value.length < 8) {
                    this.showFieldError(fieldName, 'Le mot de passe doit contenir au moins 8 caractères');
                    return false;
                }
                break;
                
            case 'prenom':
            case 'nom':
                if (value && value.length < 2) {
                    this.showFieldError(fieldName, 'Minimum 2 caractères');
                    return false;
                }
                break;
                
            case 'poste':
                if (value && value.length < 2) {
                    this.showFieldError(fieldName, 'Veuillez préciser votre poste');
                    return false;
                }
                break;
        }

        return true;
    }

    validatePasswordMatch() {
        const password = this.passwordInput.value;
        const confirmPassword = this.confirmPasswordInput.value;
        
        this.clearFieldError(this.confirmPasswordInput);

        if (confirmPassword && password !== confirmPassword) {
            this.showFieldError('confirm_password', 'Les mots de passe ne correspondent pas');
            return false;
        }

        return true;
    }

    isValidEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }

    showFieldError(fieldName, message) {
        const errorElement = document.getElementById(`${fieldName}-error`);
        if (errorElement) {
            errorElement.textContent = message;
        }
    }

    clearFieldError(field) {
        const errorElement = document.getElementById(`${field.name}-error`);
        if (errorElement) {
            errorElement.textContent = '';
        }
    }

    showSuccess(message) {
        this.successMessage.querySelector('span').textContent = message;
        this.successMessage.style.display = 'flex';
        this.errorMessage.style.display = 'none';
        
        // Scroll vers le message
        this.successMessage.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    showError(message) {
        this.errorMessage.querySelector('span').textContent = message;
        this.errorMessage.style.display = 'flex';
        this.successMessage.style.display = 'none';
        
        // Scroll vers le message
        this.errorMessage.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    hideMessages() {
        this.successMessage.style.display = 'none';
        this.errorMessage.style.display = 'none';
    }

    setLoading(loading) {
        this.submitBtn.disabled = loading;
        
        if (loading) {
            this.submitBtn.classList.add('loading');
            this.submitBtn.querySelector('i').style.display = 'none';
        } else {
            this.submitBtn.classList.remove('loading');
            this.submitBtn.querySelector('i').style.display = 'inline';
        }
    }
}

// Initialisation
document.addEventListener('DOMContentLoaded', () => {
    new VaegRegistration();
});

// Fonction utilitaire pour formater le téléphone
function formatPhoneNumber(input) {
    let value = input.value.replace(/\D/g, '');
    
    if (value.startsWith('33')) {
        value = '+' + value;
    } else if (value.startsWith('0') && value.length === 10) {
        value = '+33' + value.substring(1);
    }
    
    input.value = value;
}
