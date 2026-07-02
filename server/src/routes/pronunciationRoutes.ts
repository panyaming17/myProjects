import { Router } from 'express';
import { authMiddleware } from '../middleware/auth';

const router = Router();
router.use(authMiddleware);

// POST /api/v1/pronunciation/tts - Generate TTS
router.post('/tts', (_req, res) => {
  res.json({ success: true, data: { message: 'TTS (to be implemented in P4-5)' } });
});

// POST /api/v1/pronunciation/evaluate - Evaluate pronunciation
router.post('/evaluate', (_req, res) => {
  res.json({ success: true, data: { message: 'Pronunciation evaluation (to be implemented in P4-5)' } });
});

export { router as pronunciationRoutes };
