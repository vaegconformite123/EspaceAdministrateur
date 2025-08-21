import Database from '../config/database';
import dotenv from 'dotenv';

dotenv.config();

async function migrateTables() {
  try {
    console.log('🔄 Début de la migration des tables...');
    
    const db = Database.getInstance();
    await db.testConnection();

    const connection = await db.getPool().getConnection();
    
    try {
      // 1. Mettre à jour la table utilisateurs_admin
      console.log('📋 Mise à jour de la table utilisateurs_admin...');
      
      // Vérifier si la colonne created_by existe déjà
      const [columns] = await connection.execute(`
        SELECT COLUMN_NAME 
        FROM INFORMATION_SCHEMA.COLUMNS 
        WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'utilisateurs_admin' AND COLUMN_NAME = 'created_by'
      `, [process.env.DB_NAME || 'bd_backoffice']);
      
      if ((columns as any[]).length === 0) {
        // Ajouter la colonne created_by
        await connection.execute(`
          ALTER TABLE utilisateurs_admin 
          ADD COLUMN created_by INT,
          ADD CONSTRAINT fk_utilisateur_created_by 
          FOREIGN KEY (created_by) REFERENCES utilisateurs_admin(id_utilisateur) ON DELETE SET NULL
        `);
        console.log('✅ Colonne created_by ajoutée');
      } else {
        console.log('ℹ️  Colonne created_by existe déjà');
      }

      // 2. Mettre à jour les rôles existants
      console.log('🔄 Mise à jour des rôles existants...');
      
      // Remplacer 'analyste' par 'moderateur' et 'juriste' par 'lecteur'
      await connection.execute(`
        UPDATE utilisateurs_admin 
        SET role = 'moderateur' 
        WHERE role = 'analyste'
      `);
      
      await connection.execute(`
        UPDATE utilisateurs_admin 
        SET role = 'lecteur' 
        WHERE role = 'juriste'
      `);
      
      console.log('✅ Rôles mis à jour');

      // 3. Modifier l'ENUM des rôles
      console.log('🔄 Modification de l\'ENUM des rôles...');
      
      // Créer une table temporaire avec la nouvelle structure
      await connection.execute(`
        CREATE TABLE utilisateurs_admin_new (
          id_utilisateur INT AUTO_INCREMENT PRIMARY KEY,
          nom VARCHAR(100) NOT NULL,
          prenom VARCHAR(100) NOT NULL,
          email VARCHAR(255) UNIQUE NOT NULL,
          mot_de_passe VARCHAR(255) NOT NULL,
          poste VARCHAR(100) NOT NULL,
          telephone VARCHAR(20),
          role ENUM('admin', 'moderateur', 'lecteur') DEFAULT 'lecteur',
          statut ENUM('actif', 'inactif', 'suspendu') DEFAULT 'actif',
          date_creation DATETIME DEFAULT CURRENT_TIMESTAMP,
          derniere_connexion DATETIME,
          created_by INT,
          FOREIGN KEY (created_by) REFERENCES utilisateurs_admin(id_utilisateur) ON DELETE SET NULL
        )
      `);
      
      // Copier les données
      await connection.execute(`
        INSERT INTO utilisateurs_admin_new 
        SELECT id_utilisateur, nom, prenom, email, mot_de_passe, poste, telephone, role, statut, date_creation, derniere_connexion, created_by
        FROM utilisateurs_admin
      `);
      
      // Remplacer l'ancienne table
      await connection.execute(`DROP TABLE utilisateurs_admin`);
      await connection.execute(`RENAME TABLE utilisateurs_admin_new TO utilisateurs_admin`);
      
      console.log('✅ Structure de la table mise à jour');

      // 4. Créer les index pour les performances
      console.log('📊 Création des index...');
      
      const indexes = [
        'CREATE INDEX idx_utilisateur_email ON utilisateurs_admin(email)',
        'CREATE INDEX idx_utilisateur_role ON utilisateurs_admin(role)',
        'CREATE INDEX idx_utilisateur_statut ON utilisateurs_admin(statut)',
        'CREATE INDEX idx_utilisateur_created_by ON utilisateurs_admin(created_by)'
      ];
      
      for (const indexQuery of indexes) {
        try {
          await connection.execute(indexQuery);
        } catch (error: any) {
          if (error.code === 'ER_DUP_KEYNAME') {
            console.log('ℹ️  Index existe déjà');
          } else {
            throw error;
          }
        }
      }
      
      console.log('✅ Index créés');

      console.log('\n🎉 Migration terminée avec succès !');
      console.log('==========================================');
      console.log('✅ Table utilisateurs_admin mise à jour');
      console.log('✅ Rôles harmonisés (admin, modérateur, lecteur)');
      console.log('✅ Contraintes de sécurité ajoutées');
      console.log('✅ Index de performance créés');
      console.log('==========================================\n');
      
    } finally {
      connection.release();
    }
    
  } catch (error) {
    console.error('❌ Erreur lors de la migration:', error);
    throw error;
  }
}

// Exécuter la migration si le script est appelé directement
if (require.main === module) {
  migrateTables()
    .then(() => {
      console.log('✅ Migration terminée');
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ Migration échouée:', error);
      process.exit(1);
    });
}

export default migrateTables;










