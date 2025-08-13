"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const database_1 = __importDefault(require("../config/database"));
const authService_1 = require("../services/authService");
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
async function createFirstAdmin() {
    try {
        console.log('🔐 Création du premier administrateur...');
        const db = database_1.default.getInstance();
        await db.testConnection();
        await db.initializeDatabase();
        const authService = new authService_1.AuthService();
        const adminData = {
            nom: 'Admin',
            prenom: 'VÆG',
            email: 'admin@vaeg-conformite.com',
            password: 'VaegAdmin2024!',
            role: 'admin',
            statut: 'actif',
            poste: 'Administrateur système'
        };
        const newAdmin = await authService.createAdmin(adminData);
        console.log('✅ Premier administrateur créé avec succès !');
        console.log('📋 Informations de connexion :');
        console.log(`   Email: ${adminData.email}`);
        console.log(`   Password: ${adminData.password}`);
        console.log(`   ID: ${newAdmin.id_utilisateur}`);
        console.log('\n⚠️  IMPORTANT: Changez ce mot de passe après la première connexion !');
        process.exit(0);
    }
    catch (error) {
        console.error('❌ Erreur création admin:', error);
        process.exit(1);
    }
}
createFirstAdmin();
//# sourceMappingURL=createFirstAdmin.js.map