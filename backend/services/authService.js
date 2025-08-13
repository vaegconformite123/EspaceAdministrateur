"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const database_1 = __importDefault(require("../config/database"));
const jwt_1 = require("../config/jwt");
class AuthService {
    constructor() {
        this.db = database_1.default.getInstance().getPool();
    }
    async findUserByEmail(email) {
        try {
            const [rows] = await this.db.execute('SELECT * FROM utilisateurs_admin WHERE email = ?', [email]);
            return rows.length > 0 ? rows[0] : null;
        }
        catch (error) {
            console.error('Erreur findUserByEmail:', error);
            return null;
        }
    }
    async login(loginData, ipAddress) {
        try {
            const [rows] = await this.db.execute('SELECT * FROM utilisateurs_admin WHERE email = ? AND statut = ?', [loginData.email, 'actif']);
            if (rows.length === 0) {
                await this.logAdminAction(null, 'login_failed', 'utilisateurs_admin', null, { reason: 'user_not_found', email: loginData.email }, ipAddress);
                throw new Error('Email ou mot de passe incorrect');
            }
            const user = rows[0];
            const isPasswordValid = await bcryptjs_1.default.compare(loginData.password, user.mot_de_passe);
            if (!isPasswordValid) {
                await this.logAdminAction(user.id_utilisateur ?? null, 'login_failed', 'utilisateurs_admin', user.id_utilisateur !== undefined ? user.id_utilisateur.toString() : null, { reason: 'invalid_password' }, ipAddress);
                throw new Error('Email ou mot de passe incorrect');
            }
            const tokenPayload = {
                user_id: user.id_utilisateur,
                email: user.email,
                role: user.role,
                nom_complet: `${user.prenom} ${user.nom}`
            };
            const accessToken = jwt_1.JWTConfig.generateAccessToken(tokenPayload);
            await this.db.execute('UPDATE utilisateurs_admin SET derniere_connexion = NOW() WHERE id_utilisateur = ?', [user.id_utilisateur]);
            await this.logAdminAction(user.id_utilisateur ?? null, 'login_success', 'utilisateurs_admin', user.id_utilisateur !== undefined ? user.id_utilisateur.toString() : null, null, ipAddress);
            const { mot_de_passe, ...userWithoutPassword } = user;
            return {
                success: true,
                user: userWithoutPassword,
                token: accessToken,
                expires_in: jwt_1.JWTConfig.getTokenExpiration()
            };
        }
        catch (error) {
            console.error('Erreur login:', error);
            throw error;
        }
    }
    async validateToken(token) {
        try {
            const payload = jwt_1.JWTConfig.verifyAccessToken(token);
            const [rows] = await this.db.execute('SELECT id_utilisateur, nom, prenom, email, role, statut, date_creation, derniere_connexion FROM utilisateurs_admin WHERE id_utilisateur = ? AND statut = ?', [payload.user_id, 'actif']);
            if (rows.length === 0) {
                return null;
            }
            return rows[0];
        }
        catch (error) {
            return null;
        }
    }
    async createAdmin(adminData) {
        try {
            const hashedPassword = await bcryptjs_1.default.hash(adminData.password, 12);
            const [result] = await this.db.execute('INSERT INTO utilisateurs_admin (nom, prenom, email, mot_de_passe, role, statut, poste, telephone) VALUES (?, ?, ?, ?, ?, ?, ?, ?)', [adminData.nom, adminData.prenom, adminData.email, hashedPassword, adminData.role, adminData.statut, adminData.poste || null, adminData.telephone || null]);
            const insertId = result.insertId;
            const [rows] = await this.db.execute('SELECT * FROM utilisateurs_admin WHERE id_utilisateur = ?', [insertId]);
            const newUser = rows[0];
            await this.logAdminAction(insertId, 'user_created', 'utilisateurs_admin', insertId.toString(), { email: adminData.email, role: adminData.role });
            return newUser;
        }
        catch (error) {
            console.error('Erreur création admin:', error);
            throw error;
        }
    }
    async logAdminAction(userId, action, tableAffectee, idEnregistrement, valeurs, ipAddress) {
        try {
            await this.db.execute('INSERT INTO logs_admin (id_utilisateur, action, table_affectee, id_enregistrement, nouvelles_valeurs, adresse_ip) VALUES (?, ?, ?, ?, ?, ?)', [userId, action, tableAffectee, idEnregistrement, valeurs ? JSON.stringify(valeurs) : null, ipAddress]);
        }
        catch (error) {
            console.error('Erreur log admin action:', error);
        }
    }
}
exports.AuthService = AuthService;
//# sourceMappingURL=authService.js.map