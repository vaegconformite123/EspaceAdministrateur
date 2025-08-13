"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.requireRole = exports.authMiddleware = void 0;
const authService_1 = require("../services/authService");
const authService = new authService_1.AuthService();
const authMiddleware = async (req, res, next) => {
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
    }
    catch (error) {
        console.error('Erreur middleware auth:', error);
        res.status(401).json({
            success: false,
            message: 'Erreur d\'authentification'
        });
    }
};
exports.authMiddleware = authMiddleware;
const requireRole = (roles) => {
    return (req, res, next) => {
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
exports.requireRole = requireRole;
//# sourceMappingURL=auth.js.map