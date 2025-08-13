import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

export const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'bd_backoffice',
  port: parseInt(process.env.DB_PORT || '3306'),
  connectionLimit: 10,
  queueLimit: 0,
  waitForConnections: true,
  timezone: '+00:00'
};

class Database {
  private static instance: Database;
  private pool: mysql.Pool;

  private constructor() {
    this.pool = mysql.createPool(dbConfig);
    console.log('🔗 Pool de connexions MySQL créé pour bd_backoffice');
  }

  public static getInstance(): Database {
    if (!Database.instance) {
      Database.instance = new Database();
    }
    return Database.instance;
  }

  public getPool(): mysql.Pool {
    return this.pool;
  }

  public async testConnection(): Promise<boolean> {
    try {
      const connection = await this.pool.getConnection();
      console.log('✅ Connexion à bd_backoffice réussie');
      
      const [rows] = await connection.execute('SELECT DATABASE() as db_name');
      console.log('📊 Base de données active:', rows);
      
      connection.release();
      return true;
    } catch (error) {
      console.error('❌ Erreur connexion bd_backoffice:', error);
      return false;
    }
  }

  public async initializeDatabase(): Promise<void> {
    try {
      const connection = await this.pool.getConnection();
      
      // Vérifier que les tables de votre vaeg.sql existent
      const tables = ['visiteurs', 'sessions', 'pages_vues', 'interactions', 'utilisateurs_admin', 'logs_admin'];
      
      for (const table of tables) {
        const [rows] = await connection.execute(
          'SELECT COUNT(*) as count FROM information_schema.tables WHERE table_schema = ? AND table_name = ?',
          [process.env.DB_NAME || 'bd_backoffice', table]
        );
        
        const tableExists = (rows as any)[0].count > 0;
        console.log(`📋 Table "${table}": ${tableExists ? '✅ Existe' : '❌ Manquante'}`);
      }

      console.log('✅ Vérification des tables terminée');
      connection.release();
    } catch (error) {
      console.error('❌ Erreur initialisation base de données:', error);
      throw error;
    }
  }

  public async closePool(): Promise<void> {
    try {
      await this.pool.end();
      console.log('🔒 Pool de connexions fermé');
    } catch (error) {
      console.error('❌ Erreur fermeture pool:', error);
    }
  }
  }


export default Database;