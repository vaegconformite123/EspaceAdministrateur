import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middleware/auth';
export declare class AuthController {
    login(req: AuthRequest, res: Response, next: NextFunction): Promise<Response<any, Record<string, any>>>;
    register(req: AuthRequest, res: Response, next: NextFunction): Promise<Response<any, Record<string, any>>>;
    logout(req: AuthRequest, res: Response, next: NextFunction): Promise<Response<any, Record<string, any>>>;
    getProfile(req: AuthRequest, res: Response, next: NextFunction): Promise<Response<any, Record<string, any>>>;
}
//# sourceMappingURL=authController.d.ts.map