
import Database from '../config/database';
import { AuthService } from '../services/authService';
import dotenv from 'dotenv';

dotenv.config({ path: './config.env' });

async function createFirstAdmin() {
  try {
    console.log('🔐 Création du premier administrateur...');
    
    const db = Database.getInstance();
    await db.testConnection();
    await db.initializeDatabase();

    const authService = new AuthService();
    
    const adminData = {
      nom: 'Admin',
      prenom: 'VÆG',
      email: 'admin@vaeg-conformite.fr',
      password: 'Admin123!@#',
      role: 'admin' as const,
      statut: 'actif' as const,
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
  } catch (error) {
    console.error('❌ Erreur création admin:', error);
    process.exit(1);
  }
}

createFirstAdmin();
