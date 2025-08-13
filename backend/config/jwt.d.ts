export interface JWTPayload {
    user_id: number;
    email: string;
    role: string;
    nom_complet: string;
    iat?: number;
    exp?: number;
}
export declare class JWTConfig {
    private static readonly JWT_SECRET;
    private static readonly JWT_EXPIRES_IN;
    static generateAccessToken(payload: Omit<JWTPayload, 'iat' | 'exp'>): string;
    static verifyAccessToken(token: string): JWTPayload;
    static refreshToken(oldToken: string): string;
    static getTokenExpiration(): number;
}
//# sourceMappingURL=jwt.d.ts.map