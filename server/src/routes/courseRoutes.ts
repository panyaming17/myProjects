import { Router } from 'express';
import { authMiddleware } from '../middleware/auth';
import { courseController } from '../controllers/courseController';

const router = Router();
router.use(authMiddleware);

// POST /api/v1/courses - Create course (with AI syllabus generation)
router.post('/', (req, res, next) => courseController.create(req, res, next));

// GET /api/v1/courses - List user courses
router.get('/', (req, res, next) => courseController.list(req, res, next));

// GET /api/v1/courses/:id - Course detail
router.get('/:id', (req, res, next) => courseController.detail(req, res, next));

// DELETE /api/v1/courses/:id
router.delete('/:id', (req, res, next) => courseController.remove(req, res, next));

export { router as courseRoutes };
