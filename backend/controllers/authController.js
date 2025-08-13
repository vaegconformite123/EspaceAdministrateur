"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthController = void 0;
const joi_1 = __importDefault(require("joi"));
const authService_1 = require("../services/authService");
const authService = new authService_1.AuthService();
const loginSchema = joi_1.default.object({
    email: joi_1.default.string().email().required(),
    password: joi_1.default.string().min(6).required(),
    remember_me: joi_1.default.boolean().optional()
});
const registerSchema = joi_1.default.object({
    email: joi_1.default.string().email().required(),
    password: joi_1.default.string().min(8).required(),
    confirm_password: joi_1.default.string().valid(joi_1.default.ref('password')).required(),
    nom: joi_1.default.string().min(2).max(50).required(),
    prenom: joi_1.default.string().min(2).max(50).required(),
    poste: joi_1.default.string().min(2).max(100).required(),
    telephone: joi_1.default.string().pattern(/^[0-9+\-\s\(\)]+$/).optional(),
    role: joi_1.default.string().valid('admin', 'moderateur', 'lecteur').default('lecteur')
});
class AuthController {
    async login(req, res, next) {
        try {
            const { error, value } = loginSchema.validate(req.body);
            if (error) {
                return res.status(400).json({
                    success: false,
                    message: 'Données invalides',
                    errors: error.details.map(detail => detail.message)
                });
            }
            const loginData = value;
            const ipAddress = req.ip || req.connection.remoteAddress;
            const result = await authService.login(loginData, ipAddress);
            const cookieOptions = {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                sameSite: 'strict',
                maxAge: loginData.remember_me ? 7 * 24 * 60 * 60 * 1000 : 24 * 60 * 60 * 1000
            };
            res.cookie('access_token', result.token, cookieOptions);
            return res.json({
                success: true,
                message: 'Connexion réussie',
                data: {
                    user: result.user,
                    token: result.token,
                    expires_in: result.expires_in
                }
            });
        }
        catch (error) {
            console.error('Erreur login controller:', error);
            return res.status(401).json({
                success: false,
                message: error instanceof Error ? error.message : 'Erreur de connexion'
            });
        }
    }
    async register(req, res, next) {
        try {
            const { error, value } = registerSchema.validate(req.body);
            if (error) {
                return res.status(400).json({
                    success: false,
                    message: 'Données invalides',
                    errors: error.details.map(detail => detail.message)
                });
            }
            const userData = value;
            const ipAddress = req.ip || req.connection.remoteAddress;
            const existingUser = await authService.findUserByEmail(userData.email);
            if (existingUser) {
                return res.status(409).json({
                    success: false,
                    message: 'Un compte avec cet email existe déjà'
                });
            }
            const newUser = await authService.createAdmin({
                email: userData.email,
                password: userData.password,
                nom: userData.nom,
                prenom: userData.prenom,
                poste: userData.poste,
                telephone: userData.telephone,
                role: userData.role,
                statut: 'actif'
            });
            return res.status(201).json({
                success: true,
                message: 'Compte créé avec succès',
                data: {
                    user: {
                        id: newUser.id_utilisateur,
                        email: newUser.email,
                        nom: newUser.nom,
                        prenom: newUser.prenom,
                        poste: newUser.poste,
                        role: newUser.role
                    }
                }
            });
        }
        catch (error) {
            console.error('Erreur register controller:', error);
            return res.status(500).json({
                success: false,
                message: error instanceof Error ? error.message : 'Erreur lors de la création du compte'
            });
        }
    }
    async logout(req, res, next) {
        try {
            res.clearCookie('access_token');
            if (req.user) {
                console.log(`Utilisateur ${req.user.email} déconnecté`);
            }
            return res.json({
                success: true,
                message: 'Déconnexion réussie'
            });
        }
        catch (error) {
            console.error('Erreur logout controller:', error);
            return res.status(500).json({
                success: false,
                message: 'Erreur de déconnexion'
            });
        }
    }
    async getProfile(req, res, next) {
        try {
            if (!req.user) {
                return res.status(401).json({
                    success: false,
                    message: 'Non authentifié'
                });
            }
            return res.json({
                success: true,
                data: {
                    user: req.user
                }
            });
        }
        catch (error) {
            console.error('Erreur get profile controller:', error);
            return res.status(500).json({
                success: false,
                message: 'Erreur récupération profil'
            });
        }
    }
}
exports.AuthController = AuthController;
//# sourceMappingURL=authController.js.map