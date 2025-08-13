import mysql from 'mysql2/promise';
export declare const dbConfig: {
    host: string;
    user: string;
    password: string;
    database: string;
    port: number;
    connectionLimit: number;
    acquireTimeout: number;
    timeout: number;
    reconnect: boolean;
};
declare class Database {
    private static instance;
    private pool;
    private constructor();
    static getInstance(): Database;
    getPool(): mysql.Pool;
    testConnection(): Promise<boolean>;
    initializeDatabase(): Promise<void>;
    closePool(): Promise<void>;
}
export default Database;
//# sourceMappingURL=database.d.ts.map