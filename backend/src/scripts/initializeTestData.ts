import Database from '../config/database';
import fs from 'fs';
import path from 'path';

async function initializeTestData() {
  console.log('🚀 Initialisation des données de test pour le dashboard...');
  
  try {
    const db = Database.getInstance();
    const connection = await db.getPool().getConnection();
    
    console.log('📊 Connexion à la base de données établie');
    
    // Lire le fichier SQL de données de test
    const sqlFilePath = path.join(__dirname, '../../../database/donnees_test_dashboard.sql');
    
    if (!fs.existsSync(sqlFilePath)) {
      throw new Error(`Fichier SQL non trouvé: ${sqlFilePath}`);
    }
    
    const sqlContent = fs.readFileSync(sqlFilePath, 'utf8');
    
    // Diviser le contenu en requêtes individuelles
    const queries = sqlContent
      .split(';')
      .map(query => query.trim())
      .filter(query => query.length > 0 && !query.startsWith('--') && !query.startsWith('/*'));
    
    console.log(`📝 ${queries.length} requêtes SQL à exécuter`);
    
    // Exécuter chaque requête
    for (let i = 0; i < queries.length; i++) {
      const query = queries[i];
      
      if (query.toLowerCase().includes('insert into')) {
        try {
          await connection.execute(query);
          console.log(`✅ Requête ${i + 1}/${queries.length} exécutée avec succès`);
        } catch (error: any) {
          // Ignorer les erreurs de doublons (clés primaires)
          if (error.code === 'ER_DUP_ENTRY') {
            console.log(`⚠️ Requête ${i + 1}/${queries.length} - Donnée déjà existante (ignorée)`);
          } else {
            console.error(`❌ Erreur requête ${i + 1}:`, error.message);
            console.log('Requête:', query.substring(0, 100) + '...');
          }
        }
      }
    }
    
    // Vérifier les données insérées
    console.log('\n📊 Vérification des données insérées:');
    
    const [visiteurs] = await connection.execute('SELECT COUNT(*) as count FROM visiteurs');
    console.log(`👥 Visiteurs: ${(visiteurs as any)[0].count}`);
    
    const [sessions] = await connection.execute('SELECT COUNT(*) as count FROM sessions');
    console.log(`🔗 Sessions: ${(sessions as any)[0].count}`);
    
    const [pages] = await connection.execute('SELECT COUNT(*) as count FROM pages_vues');
    console.log(`📄 Pages vues: ${(pages as any)[0].count}`);
    
    const [interactions] = await connection.execute('SELECT COUNT(*) as count FROM interactions');
    console.log(`🖱️ Interactions: ${(interactions as any)[0].count}`);
    
    const [admins] = await connection.execute('SELECT COUNT(*) as count FROM utilisateurs_admin');
    console.log(`👨‍💼 Administrateurs: ${(admins as any)[0].count}`);
    
    connection.release();
    
    console.log('\n✅ Initialisation des données de test terminée avec succès !');
    console.log('🎯 Le dashboard devrait maintenant afficher des données réelles.');
    
  } catch (error) {
    console.error('❌ Erreur lors de l\'initialisation des données de test:', error);
    process.exit(1);
  }
}

// Exécuter le script si appelé directement
if (require.main === module) {
  initializeTestData()
    .then(() => {
      console.log('🎉 Script terminé avec succès');
      process.exit(0);
    })
    .catch((error) => {
      console.error('💥 Erreur fatale:', error);
      process.exit(1);
    });
}

export default initializeTestData;
