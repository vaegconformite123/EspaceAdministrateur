import * as jwt from 'jsonwebtoken';

export interface JWTPayload {
  user_id: number;
  email: string;
  role: string;
  nom_complet: string;
  iat?: number;
  exp?: number;
}

export class JWTConfig {
  private static readonly JWT_SECRET = process.env.JWT_SECRET || 'vaeg_conformite_secret_2024';
  private static readonly JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '24h';

  static generateAccessToken(payload: Omit<JWTPayload, 'iat' | 'exp'>): string {
    return jwt.sign(payload, this.JWT_SECRET, { 
      expiresIn: this.JWT_EXPIRES_IN,
      issuer: 'vaeg-conformite-backoffice',
      audience: 'vaeg-admin-panel'
    } as jwt.SignOptions);
  }

  static verifyAccessToken(token: string): JWTPayload {
    try {
      return jwt.verify(token, this.JWT_SECRET, {
        issuer: 'vaeg-conformite-backoffice',
        audience: 'vaeg-admin-panel'
      }) as JWTPayload;
    } catch (error) {
      throw new Error('Token invalide ou expiré');
    }
  }

  static refreshToken(oldToken: string): string {
    try {
      const decoded = this.verifyAccessToken(oldToken);
      const { iat, exp, ...payload } = decoded;
      return this.generateAccessToken(payload);
    } catch (error) {
      throw new Error('Impossible de rafraîchir le token');
    }
  }

  static getTokenExpiration(): number {
    // Convertir en millisecondes pour le frontend
    const expiresIn = this.JWT_EXPIRES_IN;
    if (expiresIn.includes('h')) {
      return parseInt(expiresIn) * 60 * 60 * 1000;
    } else if (expiresIn.includes('d')) {
      return parseInt(expiresIn) * 24 * 60 * 60 * 1000;
    }
    return 24 * 60 * 60 * 1000; // Par défaut 24h
  }
}