
import express from 'express';
import { AuthController } from '../controllers/authController';
import { authMiddleware, requireRole } from '../middleware/auth';

const router = express.Router();
const authController = new AuthController();

// Routes publiques
router.post('/login', authController.login.bind(authController));
router.post('/register', authController.register.bind(authController));

// Routes protégées - Utilisateur connecté
router.use(authMiddleware);
router.post('/logout', authController.logout.bind(authController));
router.get('/profile', authController.getProfile.bind(authController));
router.put('/profile', authController.updateProfile.bind(authController));
router.delete('/account', authController.deleteAccount.bind(authController));

export default router;
