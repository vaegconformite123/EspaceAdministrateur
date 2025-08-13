
import { Response, NextFunction } from 'express';
import Joi from 'joi';
import { AuthService } from '../services/authService';
import { LoginRequest, AuthRequest } from '../types/auth';

const authService = new AuthService();

const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
  remember_me: Joi.boolean().optional()
});

const registerSchema = Joi.object({
  email: Joi.string().email().pattern(/\.fr$/).required().messages({
    'string.pattern.base': 'Seules les adresses email de l\'entreprise se terminant par .fr sont autorisées'
  }),
  password: Joi.string().min(8).required(),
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
        maxAge: loginData.remember_me ? 7 * 24 * 60 * 60 * 1000 : 24 * 60 * 60 * 1000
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
      // Validation des données
      const { error, value } = registerSchema.validate(req.body);
      if (error) {
        return res.status(400).json({
          success: false,
          message: 'Données invalides',
          errors: error.details.map(detail => detail.message)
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
        newPassword: Joi.string().min(8).optional(),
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

      const userId = req.user.id_utilisateur!;
      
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
}
