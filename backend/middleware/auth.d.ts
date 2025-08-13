import { Request, Response, NextFunction } from 'express';
import { IUtilisateurAdmin } from '../types/auth';
export interface AuthRequest extends Request {
    user?: IUtilisateurAdmin;
}
export declare const authMiddleware: (req: AuthRequest, res: Response, next: NextFunction) => Promise<void>;
export declare const requireRole: (roles: string[]) => (req: AuthRequest, res: Response, next: NextFunction) => void;
//# sourceMappingURL=auth.d.ts.map