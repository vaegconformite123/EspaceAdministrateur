
import { Response, NextFunction } from 'express';
import { AuthService } from '../services/authService';
import { AuthRequest } from '../types/auth';

const authService = new AuthService();

export const authMiddleware = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    const token = req.cookies?.access_token || (authHeader && authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null);

    if (!token) {
      res.status(401).json({
        success: false,
        message: 'Token d\'authentification requis'
      });
      return;
    }

    const user = await authService.validateToken(token);
    if (!user) {
      res.status(401).json({
        success: false,
        message: 'Session invalide ou expirée'
      });
      return;
    }

    req.user = user;
    next();
  } catch (error) {
    console.error('Erreur middleware auth:', error);
    res.status(401).json({
      success: false,
      message: 'Erreur d\'authentification'
    });
  }
};

// Middleware pour les actions administratives (admin + modérateur)
export const requireAdminOrModerator = (req: AuthRequest, res: Response, next: NextFunction): void => {
  if (!req.user) {
    res.status(401).json({
      success: false,
      message: 'Authentification requise'
    });
    return;
  }

  if (!['admin', 'moderateur'].includes(req.user.role)) {
    res.status(403).json({
      success: false,
      message: 'Accès réservé aux administrateurs et modérateurs'
    });
    return;
  }

  next();
};

// Middleware pour les actions admin uniquement
export const requireAdmin = (req: AuthRequest, res: Response, next: NextFunction): void => {
  if (!req.user) {
    res.status(401).json({
      success: false,
      message: 'Authentification requise'
    });
    return;
  }

  if (req.user.role !== 'admin') {
    res.status(403).json({
      success: false,
      message: 'Accès réservé aux administrateurs'
    });
    return;
  }

  next();
};

// Middleware pour lecture seule (tous les rôles)
export const requireReadAccess = (req: AuthRequest, res: Response, next: NextFunction): void => {
  if (!req.user) {
    res.status(401).json({
      success: false,
      message: 'Authentification requise'
    });
    return;
  }

  // Tous les rôles authentifiés ont accès en lecture
  next();
};

// Ancien middleware maintenu pour compatibilité
export const requireRole = (roles: string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: 'Authentification requise'
      });
      return;
    }

    if (!roles.includes(req.user.role)) {
      res.status(403).json({
        success: false,
        message: 'Permissions insuffisantes'
      });
      return;
    }

    next();
  };
};
