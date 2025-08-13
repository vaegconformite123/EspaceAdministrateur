export interface IUtilisateurAdmin {
    id_utilisateur?: number;
    nom: string;
    prenom: string;
    email: string;
    mot_de_passe: string;
    role: 'admin' | 'moderateur' | 'lecteur';
    statut: 'actif' | 'inactif' | 'suspendu';
    poste?: string;
    telephone?: string;
    date_creation?: Date;
    derniere_connexion?: Date;
}
export interface LoginRequest {
    email: string;
    password: string;
    remember_me?: boolean;
}
export interface LoginResponse {
    success: boolean;
    user: Omit<IUtilisateurAdmin, 'mot_de_passe'>;
    token: string;
    expires_in: number;
}
export interface JWTPayload {
    user_id: number;
    email: string;
    role: string;
    nom_complet: string;
    iat?: number;
    exp?: number;
}
export interface AuthRequest extends Request {
    user?: IUtilisateurAdmin;
}
//# sourceMappingURL=auth.d.ts.map