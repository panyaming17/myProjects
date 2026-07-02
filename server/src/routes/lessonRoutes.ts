import { Router } from 'express';
import { authMiddleware } from '../middleware/auth';
import { lessonController } from '../controllers/lessonController';

const router = Router();
router.use(authMiddleware);

// GET /api/v1/lessons/:id - Lesson detail
router.get('/:id', (req, res, next) => lessonController.detail(req, res, next));

// POST /api/v1/lessons/:id/complete - Mark lesson complete (handles unlocking)
router.post('/:id/complete', (req, res, next) => lessonController.complete(req, res, next));

export { router as lessonRoutes };
