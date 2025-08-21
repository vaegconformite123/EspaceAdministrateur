import bcrypt from 'bcryptjs';
import { RowDataPacket } from 'mysql2';
import Database from '../config/database';
import { JWTConfig } from '../config/jwt';
import { IUtilisateurAdmin, LoginRequest, LoginResponse } from '../types/auth';

export class AuthService {
  private db = Database.getInstance().getPool();

  async findUserByEmail(email: string): Promise<IUtilisateurAdmin | null> {
    try {
      const [rows] = await this.db.execute<RowDataPacket[]>(
        'SELECT * FROM utilisateurs_admin WHERE email = ?',
        [email]
      );

      return rows.length > 0 ? rows[0] as IUtilisateurAdmin : null;
    } catch (error) {
      console.error('Erreur findUserByEmail:', error);
      return null;
    }
  }

  async login(loginData: LoginRequest, ipAddress?: string): Promise<LoginResponse> {
    try {
      // Récupérer l'utilisateur par email
      const [rows] = await this.db.execute<RowDataPacket[]>(
        'SELECT * FROM utilisateurs_admin WHERE email = ? AND statut = ?',
        [loginData.email, 'actif']
      );

      let user: IUtilisateurAdmin | null = null;
      let isPasswordValid = false;

      if (rows.length > 0) {
        user = rows[0] as IUtilisateurAdmin;
        // Toujours vérifier le mot de passe pour éviter les attaques de timing
        isPasswordValid = await bcrypt.compare(loginData.password, user.mot_de_passe);
      } else {
        // Effectuer un hachage factice pour maintenir le temps de réponse constant
        await bcrypt.compare(loginData.password, '$2b$14$fake.hash.to.prevent.timing.attacks.dummy.value');
      }

      if (!user || !isPasswordValid) {
        await this.logAdminAction(
          user?.id_utilisateur || null,
          'login_failed',
          'utilisateurs_admin',
          user?.id_utilisateur ? user.id_utilisateur.toString() : null,
          { reason: user ? 'invalid_password' : 'user_not_found', email: loginData.email },
          ipAddress
        );
        throw new Error('Email ou mot de passe incorrect');
      }

      // Générer le token JWT
      const tokenPayload = {
        user_id: user.id_utilisateur!,
        email: user.email,
        role: user.role,
        nom_complet: `${user.prenom} ${user.nom}`
      };

      const accessToken = JWTConfig.generateAccessToken(tokenPayload);

      // Mettre à jour la dernière connexion
      await this.db.execute(
        'UPDATE utilisateurs_admin SET derniere_connexion = NOW() WHERE id_utilisateur = ?',
        [user.id_utilisateur]
      );

      // Logger la connexion réussie
      await this.logAdminAction(
        user.id_utilisateur ?? null,
        'login_success',
        'utilisateurs_admin',
        user.id_utilisateur !== undefined ? user.id_utilisateur.toString() : null,
        null,
        ipAddress
      );

      const { mot_de_passe, ...userWithoutPassword } = user;

      return {
        success: true,
        user: userWithoutPassword,
        token: accessToken,
        expires_in: JWTConfig.getTokenExpiration()
      };
    } catch (error) {
      console.error('Erreur login:', error);
      throw error;
    }
  }

  async validateToken(token: string): Promise<IUtilisateurAdmin | null> {
    try {
      const payload = JWTConfig.verifyAccessToken(token);

      // Récupérer les infos utilisateur
      const [rows] = await this.db.execute<RowDataPacket[]>(
        'SELECT id_utilisateur, nom, prenom, email, poste, telephone, role, statut, date_creation, derniere_connexion FROM utilisateurs_admin WHERE id_utilisateur = ? AND statut = ?',
        [payload.user_id, 'actif']
      );

      if (rows.length === 0) {
        return null;
      }

      return rows[0] as IUtilisateurAdmin;
    } catch (error) {
      return null;
    }
  }

  async createAdmin(adminData: { 
    email: string; 
    password: string; 
    nom: string; 
    prenom: string; 
    poste?: string; 
    telephone?: string; 
    role: string; 
    statut: string;
    created_by?: number | null;
  }): Promise<IUtilisateurAdmin> {
    try {
      const hashedPassword = await bcrypt.hash(adminData.password, 14);

      const [result] = await this.db.execute(
        'INSERT INTO utilisateurs_admin (nom, prenom, email, mot_de_passe, role, statut, poste, telephone, created_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [adminData.nom, adminData.prenom, adminData.email, hashedPassword, adminData.role, adminData.statut, adminData.poste || null, adminData.telephone || null, adminData.created_by || null]
      );

      const insertId = (result as any).insertId;
      
      // Récupérer l'utilisateur créé
      const [rows] = await this.db.execute<RowDataPacket[]>(
        'SELECT * FROM utilisateurs_admin WHERE id_utilisateur = ?',
        [insertId]
      );

      const newUser = rows[0] as IUtilisateurAdmin;
      
      // Logger la création
      await this.logAdminAction(insertId, 'USER_CREATED', 'utilisateurs_admin', insertId.toString(), { email: adminData.email, role: adminData.role });

      return newUser;
    } catch (error) {
      console.error('Erreur création admin:', error);
      throw error;
    }
  }

  async updateUserProfile(userId: number, updateData: {
    nom?: string;
    prenom?: string;
    email?: string;
    poste?: string;
    telephone?: string;
    currentPassword?: string;
    newPassword?: string;
  }): Promise<IUtilisateurAdmin> {
    try {
      const connection = await this.db.getConnection();
      
      try {
        await connection.beginTransaction();

        // Récupérer l'utilisateur actuel
        const [userRows] = await connection.execute(
          'SELECT * FROM utilisateurs_admin WHERE id_utilisateur = ?',
          [userId]
        ) as any[];

        if (!userRows || userRows.length === 0) {
          throw new Error('Utilisateur non trouvé');
        }

        const currentUser = userRows[0];

        // Si un nouveau mot de passe est fourni, vérifier l'ancien
        if (updateData.newPassword) {
          if (!updateData.currentPassword) {
            throw new Error('Le mot de passe actuel est requis pour changer le mot de passe');
          }

          const isCurrentPasswordValid = await bcrypt.compare(updateData.currentPassword, currentUser.mot_de_passe);
          if (!isCurrentPasswordValid) {
            throw new Error('Le mot de passe actuel est incorrect');
          }
        }

        // Préparer les données à mettre à jour
        const fieldsToUpdate: string[] = [];
        const values: any[] = [];

        if (updateData.nom !== undefined) {
          fieldsToUpdate.push('nom = ?');
          values.push(updateData.nom);
        }

        if (updateData.prenom !== undefined) {
          fieldsToUpdate.push('prenom = ?');
          values.push(updateData.prenom);
        }

        if (updateData.email !== undefined) {
          fieldsToUpdate.push('email = ?');
          values.push(updateData.email);
        }

        if (updateData.poste !== undefined) {
          fieldsToUpdate.push('poste = ?');
          values.push(updateData.poste);
        }

        if (updateData.telephone !== undefined) {
          fieldsToUpdate.push('telephone = ?');
          values.push(updateData.telephone || null);
        }

        if (updateData.newPassword) {
          const hashedPassword = await bcrypt.hash(updateData.newPassword, 14);
          fieldsToUpdate.push('mot_de_passe = ?');
          values.push(hashedPassword);
        }

        if (fieldsToUpdate.length === 0) {
          throw new Error('Aucune donnée à mettre à jour');
        }

        // Ajouter l'ID utilisateur à la fin pour la clause WHERE
        values.push(userId);

        // Exécuter la mise à jour
        await connection.execute(
          `UPDATE utilisateurs_admin SET ${fieldsToUpdate.join(', ')} WHERE id_utilisateur = ?`,
          values
        );

        // Récupérer l'utilisateur mis à jour
        const [updatedUserRows] = await connection.execute(
          'SELECT id_utilisateur, nom, prenom, email, role, statut, poste, telephone, date_creation, derniere_connexion, created_by FROM utilisateurs_admin WHERE id_utilisateur = ?',
          [userId]
        ) as any[];

        const updatedUser = updatedUserRows[0];

        // Logger l'action
        await this.logAdminAction(
          userId,
          'UPDATE_PROFILE',
          'utilisateurs_admin',
          userId.toString(),
          updateData
        );

        await connection.commit();

        return updatedUser;
      } catch (error) {
        await connection.rollback();
        throw error;
      } finally {
        connection.release();
      }
    } catch (error) {
      console.error('Erreur update user profile:', error);
      throw error;
    }
  }

  async verifyPassword(userId: number, password: string): Promise<boolean> {
    try {
      const [rows] = await this.db.execute<RowDataPacket[]>(
        'SELECT mot_de_passe FROM utilisateurs_admin WHERE id_utilisateur = ?',
        [userId]
      );

      if (rows.length === 0) {
        return false;
      }

      const user = rows[0];
      return await bcrypt.compare(password, user.mot_de_passe);
    } catch (error) {
      console.error('Erreur vérification mot de passe:', error);
      return false;
    }
  }

  async deleteUserAccount(userId: number): Promise<void> {
    try {
      const connection = await this.db.getConnection();
      
      try {
        await connection.beginTransaction();

        // Vérifier que l'utilisateur existe
        const [userRows] = await connection.execute(
          'SELECT * FROM utilisateurs_admin WHERE id_utilisateur = ?',
          [userId]
        ) as any[];

        if (!userRows || userRows.length === 0) {
          throw new Error('Utilisateur non trouvé');
        }

        const user = userRows[0];

        // Logger l'action avant la suppression
        await this.logAdminAction(
          userId,
          'DELETE_ACCOUNT',
          'utilisateurs_admin',
          userId.toString(),
          { email: user.email, nom: user.nom, prenom: user.prenom }
        );

        // Supprimer l'utilisateur
        await connection.execute(
          'DELETE FROM utilisateurs_admin WHERE id_utilisateur = ?',
          [userId]
        );

        await connection.commit();
      } catch (error) {
        await connection.rollback();
        throw error;
      } finally {
        connection.release();
      }
    } catch (error) {
      console.error('Erreur delete user account:', error);
      throw error;
    }
  }

  private async logAdminAction(
    userId: number | null, 
    action: string, 
    tableAffectee: string, 
    idEnregistrement: string | null, 
    valeurs?: any, 
    ipAddress?: string
  ): Promise<void> {
    try {
      // S'assurer qu'aucun paramètre n'est undefined
      const safeUserId = userId ?? null;
      const safeAction = action || 'UNKNOWN_ACTION';
      const safeTableAffectee = tableAffectee || 'unknown_table';
      const safeIdEnregistrement = idEnregistrement ?? null;
      const safeValeurs = valeurs ? JSON.stringify(valeurs) : null;
      const safeIpAddress = ipAddress ?? null;

      await this.db.execute(
        'INSERT INTO logs_admin (id_utilisateur, action, table_affectee, id_enregistrement, nouvelles_valeurs, adresse_ip) VALUES (?, ?, ?, ?, ?, ?)',
        [safeUserId, safeAction, safeTableAffectee, safeIdEnregistrement, safeValeurs, safeIpAddress]
      );
    } catch (error) {
      console.error('Erreur log admin action:', error);
    }
  }
}
