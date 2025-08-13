"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.dbConfig = void 0;
const promise_1 = __importDefault(require("mysql2/promise"));
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
exports.dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'bd_backoffice',
    port: parseInt(process.env.DB_PORT || '3306'),
    connectionLimit: 10,
    acquireTimeout: 60000,
    timeout: 60000,
    reconnect: true
};
class Database {
    constructor() {
        this.pool = promise_1.default.createPool(exports.dbConfig);
        console.log('🔗 Pool de connexions MySQL créé pour bd_backoffice');
    }
    static getInstance() {
        if (!Database.instance) {
            Database.instance = new Database();
        }
        return Database.instance;
    }
    getPool() {
        return this.pool;
    }
    async testConnection() {
        try {
            const connection = await this.pool.getConnection();
            console.log('✅ Connexion à bd_backoffice réussie');
            const [rows] = await connection.execute('SELECT DATABASE() as db_name');
            console.log('📊 Base de données active:', rows);
            connection.release();
            return true;
        }
        catch (error) {
            console.error('❌ Erreur connexion bd_backoffice:', error);
            return false;
        }
    }
    async initializeDatabase() {
        try {
            const connection = await this.pool.getConnection();
            const tables = ['visiteurs', 'sessions', 'pages_vues', 'interactions', 'utilisateurs_admin', 'logs_admin'];
            for (const table of tables) {
                const [rows] = await connection.execute('SELECT COUNT(*) as count FROM information_schema.tables WHERE table_schema = ? AND table_name = ?', [process.env.DB_NAME || 'bd_backoffice', table]);
                const tableExists = rows[0].count > 0;
                console.log(`📋 Table "${table}": ${tableExists ? '✅ Existe' : '❌ Manquante'}`);
            }
            console.log('✅ Vérification des tables terminée');
            connection.release();
        }
        catch (error) {
            console.error('❌ Erreur initialisation base de données:', error);
            throw error;
        }
    }
    async closePool() {
        try {
            await this.pool.end();
            console.log('🔒 Pool de connexions fermé');
        }
        catch (error) {
            console.error('❌ Erreur fermeture pool:', error);
        }
    }
}
exports.default = Database;
//# sourceMappingURL=database.js.map