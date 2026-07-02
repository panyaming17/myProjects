import { Router } from 'express';
import { authMiddleware } from '../middleware/auth';

const router = Router();
router.use(authMiddleware);

// GET /api/v1/progress
router.get('/', (_req, res) => {
  res.json({ success: true, data: { courses: [], totalStudyTime: 0 } });
});

// GET /api/v1/progress/course/:courseId
router.get('/course/:courseId', (_req, res) => {
  res.json({ success: true, data: { message: 'Course progress (to be implemented in P4-2)' } });
});

export { router as progressRoutes };
