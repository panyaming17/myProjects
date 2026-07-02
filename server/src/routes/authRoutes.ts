import { Router } from 'express';
import { authMiddleware } from '../middleware/auth';
import { authController } from '../controllers/authController';

const router = Router();

// POST /api/v1/auth/register
router.post('/register', (req, res, next) => authController.register(req, res, next));

// POST /api/v1/auth/login
router.post('/login', (req, res, next) => authController.login(req, res, next));

// GET /api/v1/auth/me
router.get('/me', authMiddleware, (req, res, next) => authController.me(req, res, next));

export { router as authRoutes };
