import { AuthService } from '../services/authService';
import Database from '../config/database';
import dotenv from 'dotenv';

dotenv.config();

async function createTestUsers() {
  try {
    console.log('👥 Création des utilisateurs de test...');
    
    const db = Database.getInstance();
    await db.testConnection();
    await db.initializeDatabase();

    const authService = new AuthService();
    
    // Supprimer les anciens utilisateurs de test s'ils existent
    console.log('🧹 Nettoyage des anciens utilisateurs de test...');
    await db.getPool().execute(
      'DELETE FROM utilisateurs_admin WHERE email IN (?, ?, ?, ?)',
      [
        'admin@vaeg-conformite.fr',
        'jean.dupont@vaeg-conformite.fr', 
        'sophie.martin@vaeg-conformite.fr',
        'pierre.bernard@vaeg-conformite.fr'
      ]
    );

    // Créer l'administrateur principal
    console.log('👤 Création de l\'administrateur principal...');
    const adminData = {
      nom: 'Admin',
      prenom: 'VÆG',
      email: 'admin@vaeg-conformite.fr',
      password: 'Admin123!',
      role: 'admin' as const,
      statut: 'actif' as const,
      poste: 'Administrateur système'
    };

    const admin = await authService.createAdmin(adminData);
    console.log(`✅ Admin créé - ID: ${admin.id_utilisateur}`);

    // Créer Jean Dupont (Admin)
    console.log('👤 Création de Jean Dupont (Admin)...');
    const jeanData = {
      nom: 'Dupont',
      prenom: 'Jean',
      email: 'jean.dupont@vaeg-conformite.fr',
      password: 'Jean123!',
      role: 'admin' as const,
      statut: 'actif' as const,
      poste: 'Directeur Technique',
      telephone: '01.23.45.67.89'
    };

    const jean = await authService.createAdmin(jeanData);
    console.log(`✅ Jean Dupont créé - ID: ${jean.id_utilisateur}`);

    // Créer Sophie Martin (Modérateur)
    console.log('👤 Création de Sophie Martin (Modérateur)...');
    const sophieData = {
      nom: 'Martin',
      prenom: 'Sophie',
      email: 'sophie.martin@vaeg-conformite.fr',
      password: 'Sophie123!',
      role: 'moderateur' as const,
      statut: 'actif' as const,
      poste: 'Chef de Projet',
      telephone: '01.23.45.67.90'
    };

    const sophie = await authService.createAdmin(sophieData);
    console.log(`✅ Sophie Martin créée - ID: ${sophie.id_utilisateur}`);

    // Créer Pierre Bernard (Lecteur)
    console.log('👤 Création de Pierre Bernard (Lecteur)...');
    const pierreData = {
      nom: 'Bernard',
      prenom: 'Pierre',
      email: 'pierre.bernard@vaeg-conformite.fr',
      password: 'Pierre123!',
      role: 'lecteur' as const,
      statut: 'actif' as const,
      poste: 'Analyste',
      telephone: '01.23.45.67.91'
    };

    const pierre = await authService.createAdmin(pierreData);
    console.log(`✅ Pierre Bernard créé - ID: ${pierre.id_utilisateur}`);

    console.log('\n🎉 TOUS LES UTILISATEURS DE TEST CRÉÉS AVEC SUCCÈS !');
    console.log('\n📋 INFORMATIONS DE CONNEXION :');
    console.log('==========================================');
    console.log('👨‍💼 ADMINISTRATEUR PRINCIPAL :');
    console.log(`   Email: ${adminData.email}`);
    console.log(`   Mot de passe: ${adminData.password}`);
    console.log(`   Rôle: ${adminData.role}`);
    
    console.log('\n👨‍💼 JEAN DUPONT (Admin) :');
    console.log(`   Email: ${jeanData.email}`);
    console.log(`   Mot de passe: ${jeanData.password}`);
    console.log(`   Rôle: ${jeanData.role}`);
    
    console.log('\n👩‍💼 SOPHIE MARTIN (Modérateur) :');
    console.log(`   Email: ${sophieData.email}`);
    console.log(`   Mot de passe: ${sophieData.password}`);
    console.log(`   Rôle: ${sophieData.role}`);
    
    console.log('\n👨‍💼 PIERRE BERNARD (Lecteur) :');
    console.log(`   Email: ${pierreData.email}`);
    console.log(`   Mot de passe: ${pierreData.password}`);
    console.log(`   Rôle: ${pierreData.role}`);
    
    console.log('\n⚠️  IMPORTANT: Ces mots de passe sont pour les tests uniquement !');
    console.log('==========================================');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Erreur création utilisateurs de test:', error);
    process.exit(1);
  }
}

createTestUsers();

