import { IUtilisateurAdmin, LoginRequest, LoginResponse } from '../types/auth';
export declare class AuthService {
    private db;
    findUserByEmail(email: string): Promise<IUtilisateurAdmin | null>;
    login(loginData: LoginRequest, ipAddress?: string): Promise<LoginResponse>;
    validateToken(token: string): Promise<IUtilisateurAdmin | null>;
    createAdmin(adminData: {
        email: string;
        password: string;
        nom: string;
        prenom: string;
        poste?: string;
        telephone?: string;
        role: string;
        statut: string;
    }): Promise<IUtilisateurAdmin>;
    private logAdminAction;
}
//# sourceMappingURL=authService.d.ts.map