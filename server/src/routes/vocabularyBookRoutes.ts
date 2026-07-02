import { Router } from 'express';
import { authMiddleware } from '../middleware/auth';

const router = Router();
router.use(authMiddleware);

// GET /api/v1/vocabulary-book
router.get('/', (_req, res) => {
  res.json({ success: true, data: [] });
});

// POST /api/v1/vocabulary-book
router.post('/', (_req, res) => {
  res.json({ success: true, data: { message: 'Vocabulary entry created (to be implemented in P4-8)' } });
});

// DELETE /api/v1/vocabulary-book/:id
router.delete('/:id', (_req, res) => {
  res.json({ success: true, data: { message: 'Vocabulary entry deleted' } });
});

// PUT /api/v1/vocabulary-book/:id/review
router.put('/:id/review', (_req, res) => {
  res.json({ success: true, data: { message: 'Vocabulary entry reviewed' } });
});

export { router as vocabularyBookRoutes };
