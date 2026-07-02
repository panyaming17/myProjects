import { Router } from 'express';
import { authMiddleware } from '../middleware/auth';

const router = Router();
router.use(authMiddleware);

// POST /api/v1/translate - Translate text
router.post('/', (_req, res) => {
  res.json({ success: true, data: { message: 'Translation (to be implemented in P4-8)' } });
});

// POST /api/v1/translate/breakdown - Sentence breakdown
router.post('/breakdown', (_req, res) => {
  res.json({ success: true, data: { message: 'Sentence breakdown (to be implemented in P4-8)' } });
});

export { router as translationRoutes };
