
import { Response, NextFunction } from 'express';
import Joi from 'joi';
import { AuthService } from '../services/authService';
import { LoginRequest, AuthRequest } from '../types/auth';

const authService = new AuthService();

const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(8).required()
});

// Politique de mot de passe renforcée
const passwordSchema = Joi.string()
  .min(12)
  .pattern(new RegExp('^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#\$%\^&\*])'))
  .required()
  .messages({
    'string.pattern.base': 'Le mot de passe doit contenir au moins une minuscule, une majuscule, un chiffre et un caractère spécial (!@#$%^&*)',
    'string.min': 'Le mot de passe doit contenir au moins 12 caractères'
  });

const registerSchema = Joi.object({
  email: Joi.string().email().pattern(/@vaeg-conformite\.fr$/).required().messages({
    'string.pattern.base': 'Seules les adresses email @vaeg-conformite.fr sont autorisées'
  }),
  password: passwordSchema,
  confirm_password: Joi.string().valid(Joi.ref('password')).required(),
  nom: Joi.string().min(2).max(50).required(),
  prenom: Joi.string().min(2).max(50).required(),
  poste: Joi.string().min(2).max(100).required(),
  telephone: Joi.string().pattern(/^[0-9+\-\s\(\)]+$/).optional(),
  role: Joi.string().valid('lecteur', 'moderateur').default('lecteur') // Admin ne peut pas être créé via inscription
});

export class AuthController {
  async login(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { error, value } = loginSchema.validate(req.body);
      if (error) {
        return res.status(400).json({
          success: false,
          message: 'Données invalides',
          errors: error.details.map(detail => detail.message)
        });
      }

      const loginData: LoginRequest = value;
      const ipAddress = req.ip || req.connection.remoteAddress;

      const result = await authService.login(loginData, ipAddress);

      const cookieOptions = {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict' as const,
        maxAge: 24 * 60 * 60 * 1000 // 24 heures par défaut
      };

      res.cookie('access_token', result.token, cookieOptions);

      return res.json({
        success: true,
        message: 'Connexion réussie',
        data: {
          user: result.user,
          token: result.token,
          expires_in: result.expires_in
        }
      });
    } catch (error) {
      console.error('Erreur login controller:', error);
      return res.status(401).json({
        success: false,
        message: error instanceof Error ? error.message : 'Erreur de connexion'
      });
    }
  }

  async register(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      console.log('📧 Données reçues pour inscription:', req.body);
      
      // Validation des données
      const { error, value } = registerSchema.validate(req.body);
      if (error) {
        console.error('❌ Erreurs de validation:', error.details);
        return res.status(400).json({
          success: false,
          message: 'Données invalides',
          errors: error.details.map(detail => detail.message),
          receivedData: req.body // Aide au debug
        });
      }

      const userData = value;
      const ipAddress = req.ip || req.connection.remoteAddress;

      // Vérifier si l'utilisateur existe déjà
      const existingUser = await authService.findUserByEmail(userData.email);
      if (existingUser) {
        return res.status(409).json({
          success: false,
          message: 'Un compte avec cet email existe déjà'
        });
      }

      // Créer le nouvel utilisateur avec le rôle par défaut (lecteur)
      const newUser = await authService.createAdmin({
        email: userData.email,
        password: userData.password,
        nom: userData.nom,
        prenom: userData.prenom,
        poste: userData.poste,
        telephone: userData.telephone,
        role: userData.role || 'lecteur', // Rôle par défaut sécurisé
        statut: 'actif',
        created_by: req.user?.id_utilisateur || null // Qui a créé ce compte
      });

      return res.status(201).json({
        success: true,
        message: 'Compte créé avec succès',
        data: {
          user: {
            id: newUser.id_utilisateur,
            email: newUser.email,
            nom: newUser.nom,
            prenom: newUser.prenom,
            poste: newUser.poste,
            role: newUser.role
          }
        }
      });
    } catch (error) {
      console.error('Erreur register controller:', error);
      return res.status(500).json({
        success: false,
        message: 'Erreur lors de la création du compte'
      });
    }
  }

  async logout(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      res.clearCookie('access_token');

      if (req.user) {
        console.log(`Utilisateur ${req.user.email} déconnecté`);
      }

      return res.json({
        success: true,
        message: 'Déconnexion réussie'
      });
    } catch (error) {
      console.error('Erreur logout controller:', error);
      return res.status(500).json({
        success: false,
        message: 'Erreur de déconnexion'
      });
    }
  }

  async getProfile(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: 'Non authentifié'
        });
      }

      return res.json({
        success: true,
        data: {
          user: req.user
        }
      });
    } catch (error) {
      console.error('Erreur get profile controller:', error);
      return res.status(500).json({
        success: false,
        message: 'Erreur récupération profil'
      });
    }
  }

  async updateProfile(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: 'Non authentifié'
        });
      }

      // Schema de validation pour la mise à jour (tous les champs optionnels)
      const updateProfileSchema = Joi.object({
        nom: Joi.string().min(2).max(50).optional(),
        prenom: Joi.string().min(2).max(50).optional(),
        email: Joi.string().email().pattern(/\.fr$/).optional().messages({
          'string.pattern.base': 'Seules les adresses email de l\'entreprise se terminant par .fr sont autorisées'
        }),
        poste: Joi.string().min(2).max(100).optional(),
        telephone: Joi.string().pattern(/^[0-9+\-\s\(\)]+$/).optional().allow(''),
        currentPassword: Joi.string().when('newPassword', {
          is: Joi.exist(),
          then: Joi.required(),
          otherwise: Joi.optional()
        }),
        newPassword: passwordSchema.optional(),
        confirmPassword: Joi.string().when('newPassword', {
          is: Joi.exist(),
          then: Joi.valid(Joi.ref('newPassword')).required(),
          otherwise: Joi.optional()
        })
      });

      const { error, value } = updateProfileSchema.validate(req.body);
      if (error) {
        return res.status(400).json({
          success: false,
          message: 'Données invalides',
          errors: error.details.map(detail => detail.message)
        });
      }

      const updateData = value;
      const userId = req.user.id_utilisateur!;

      // Si l'email change, vérifier qu'il n'existe pas déjà
      if (updateData.email && updateData.email !== req.user.email) {
        const existingUser = await authService.findUserByEmail(updateData.email);
        if (existingUser) {
          return res.status(409).json({
            success: false,
            message: 'Un compte avec cet email existe déjà'
          });
        }
      }

      // Mise à jour du profil
      const updatedUser = await authService.updateUserProfile(userId, updateData);

      return res.json({
        success: true,
        message: 'Profil mis à jour avec succès',
        data: {
          user: updatedUser
        }
      });
    } catch (error) {
      console.error('Erreur update profile controller:', error);
      return res.status(500).json({
        success: false,
        message: 'Erreur lors de la mise à jour du profil'
      });
    }
  }

  async deleteAccount(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: 'Non authentifié'
        });
      }

      const { password } = req.body;
      
      if (!password) {
        return res.status(400).json({
          success: false,
          message: 'Le mot de passe est requis pour supprimer le compte'
        });
      }

      const userId = req.user.id_utilisateur!;
      
      // Vérifier le mot de passe avant la suppression
      const isPasswordValid = await authService.verifyPassword(userId, password);
      if (!isPasswordValid) {
        return res.status(401).json({
          success: false,
          message: 'Mot de passe incorrect'
        });
      }
      
      // Supprimer le compte
      await authService.deleteUserAccount(userId);

      // Supprimer le cookie
      res.clearCookie('access_token');

      return res.json({
        success: true,
        message: 'Compte supprimé avec succès. Vous allez être redirigé vers la page de connexion.'
      });
    } catch (error) {
      console.error('Erreur delete account controller:', error);
      return res.status(500).json({
        success: false,
        message: 'Erreur lors de la suppression du compte'
      });
    }
  }

  async validateToken(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      // Si on arrive ici, le token est valide (middleware authMiddleware)
      return res.json({
        success: true,
        message: 'Token valide',
        userId: req.user?.id_utilisateur
      });
    } catch (error) {
      console.error('Erreur validation token:', error);
      return res.status(500).json({
        success: false,
        message: 'Erreur serveur'
      });
    }
  }
}
