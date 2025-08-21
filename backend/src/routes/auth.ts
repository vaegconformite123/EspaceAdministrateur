
import express from 'express';
import { AuthController } from '../controllers/authController';
import { authMiddleware, requireAdminOrModerator, requireAdmin, requireReadAccess } from '../middleware/auth';

const router = express.Router();
const authController = new AuthController();

// Routes publiques
router.post('/login', authController.login.bind(authController));
router.post('/register', authController.register.bind(authController));

// Routes protégées - Utilisateur connecté
router.use(authMiddleware);

// Routes accessibles à tous les utilisateurs connectés
router.post('/logout', authController.logout.bind(authController));
router.get('/profile', authController.getProfile.bind(authController));
router.put('/profile', authController.updateProfile.bind(authController));
router.post('/account/delete', authController.deleteAccount.bind(authController));
router.get('/validate', authController.validateToken.bind(authController));

export default router;
