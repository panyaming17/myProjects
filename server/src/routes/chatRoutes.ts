import { Router } from 'express';
import { authMiddleware } from '../middleware/auth';
import { chatController } from '../controllers/chatController';

const router = Router();
router.use(authMiddleware);

// GET /api/v1/chat/:lessonId/messages - Chat history
router.get('/:lessonId/messages', (req, res, next) => chatController.getMessages(req, res, next));

// POST /api/v1/chat/:lessonId - SSE streaming chat (THE CORE)
router.post('/:lessonId', (req, res, next) => chatController.sendMessage(req, res, next));

export { router as chatRoutes };
