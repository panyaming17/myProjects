import { Request, Response, NextFunction } from 'express';
import { courseService } from '../services/courseService';

export const lessonController = {
  detail(req: Request, res: Response, next: NextFunction): void {
    try {
      const lesson = courseService.getLesson(parseInt(req.params.id as string));
      res.json({ success: true, data: lesson });
    } catch (err) {
      next(err);
    }
  },

  complete(req: Request, res: Response, next: NextFunction): void {
    try {
      const result = courseService.completeLesson(parseInt(req.params.id as string));
      res.json({ success: true, data: result });
    } catch (err) {
      next(err);
    }
  },
};
