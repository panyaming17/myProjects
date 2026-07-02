import { Request, Response, NextFunction } from 'express';
import { setupSSE } from '../utils/sse';
import { chatService } from '../services/chatService';

export const chatController = {
  /**
   * GET /api/v1/chat/:lessonId/messages
   * Get chat history for a lesson.
   */
  getMessages(req: Request, res: Response, next: NextFunction): void {
    try {
      const lessonId = parseInt(req.params.lessonId as string);
      const limit = parseInt(req.query.limit as string) || 50;
      const before = req.query.before ? parseInt(req.query.before as string) : undefined;

      const messages = chatService.getMessages(lessonId, limit, before);
      res.json({ success: true, data: messages });
    } catch (err) {
      next(err);
    }
  },

  /**
   * POST /api/v1/chat/:lessonId
   * SSE streaming chat endpoint — the core learning interaction.
   */
  async sendMessage(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const lessonId = parseInt(req.params.lessonId as string);
      const { content, contentType = 'text' } = req.body;

      if (!content || content.trim().length === 0) {
        res.status(400).json({
          success: false,
          error: { code: 'VALIDATION_ERROR', message: 'Message content is required' },
        });
        return;
      }

      // Setup SSE connection
      const sse = setupSSE(res);

      // Handle client disconnect
      req.on('close', () => {
        sse.end();
      });

      // Process message with streaming
      await chatService.processChatMessage(
        lessonId,
        req.user!.userId,
        content,
        contentType,
        sse
      );

      sse.end();
    } catch (err) {
      next(err);
    }
  },
};
