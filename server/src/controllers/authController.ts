import { Request, Response, NextFunction } from 'express';
import { UserModel } from '../models/userModel';
import { hashPassword, comparePassword } from '../utils/hash';
import { signToken } from '../utils/jwt';
import { AppError } from '../middleware/errorHandler';

export const authController = {
  /**
   * POST /api/v1/auth/register
   */
  async register(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { username, password, displayName } = req.body;

      // Validate input
      if (!username || !password) {
        throw new AppError(400, 'VALIDATION_ERROR', 'Username and password are required');
      }
      if (username.length < 3) {
        throw new AppError(400, 'VALIDATION_ERROR', 'Username must be at least 3 characters');
      }
      if (password.length < 6) {
        throw new AppError(400, 'VALIDATION_ERROR', 'Password must be at least 6 characters');
      }

      // Check if username already exists
      if (UserModel.exists(username)) {
        throw new AppError(409, 'USERNAME_TAKEN', 'This username is already taken');
      }

      // Hash password and create user
      const passwordHash = await hashPassword(password);
      const user = UserModel.create(username, passwordHash, displayName);

      // Generate token
      const token = signToken({ userId: user.id, username: user.username });

      res.status(201).json({
        success: true,
        data: {
          token,
          user: UserModel.toPublic(user),
        },
      });
    } catch (err) {
      next(err);
    }
  },

  /**
   * POST /api/v1/auth/login
   */
  async login(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { username, password } = req.body;

      if (!username || !password) {
        throw new AppError(400, 'VALIDATION_ERROR', 'Username and password are required');
      }

      // Find user
      const user = UserModel.findByUsername(username);
      if (!user) {
        throw new AppError(401, 'INVALID_CREDENTIALS', 'Invalid username or password');
      }

      // Verify password
      const valid = await comparePassword(password, user.password_hash);
      if (!valid) {
        throw new AppError(401, 'INVALID_CREDENTIALS', 'Invalid username or password');
      }

      // Generate token
      const token = signToken({ userId: user.id, username: user.username });

      res.json({
        success: true,
        data: {
          token,
          user: UserModel.toPublic(user),
        },
      });
    } catch (err) {
      next(err);
    }
  },

  /**
   * GET /api/v1/auth/me
   */
  me(req: Request, res: Response, next: NextFunction): void {
    try {
      if (!req.user) {
        throw new AppError(401, 'UNAUTHORIZED', 'Not authenticated');
      }

      const user = UserModel.findById(req.user.userId);
      if (!user) {
        throw new AppError(404, 'USER_NOT_FOUND', 'User not found');
      }

      res.json({
        success: true,
        data: UserModel.toPublic(user),
      });
    } catch (err) {
      next(err);
    }
  },
};
