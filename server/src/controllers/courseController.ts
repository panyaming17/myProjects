import { Request, Response, NextFunction } from 'express';
import { courseService } from '../services/courseService';
import { CourseModel } from '../models/courseModel';
import { AppError } from '../middleware/errorHandler';

export const courseController = {
  async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { languageId, level } = req.body;
      if (!languageId || !level) {
        throw new AppError(400, 'VALIDATION_ERROR', 'languageId and level are required');
      }
      if (!['beginner', 'elementary'].includes(level)) {
        throw new AppError(400, 'VALIDATION_ERROR', 'level must be "beginner" or "elementary"');
      }

      const course = await courseService.createCourse(req.user!.userId, languageId, level);
      res.status(201).json({ success: true, data: course });
    } catch (err) {
      next(err);
    }
  },

  list(_req: Request, res: Response, next: NextFunction): void {
    try {
      const courses = courseService.getCourseList(_req.user!.userId);
      res.json({ success: true, data: courses });
    } catch (err) {
      next(err);
    }
  },

  detail(req: Request, res: Response, next: NextFunction): void {
    try {
      const course = courseService.getCourseDetail(parseInt(req.params.id as string));
      res.json({ success: true, data: course });
    } catch (err) {
      next(err);
    }
  },

  remove(req: Request, res: Response, next: NextFunction): void {
    try {
      const course = CourseModel.findById(parseInt(req.params.id as string));
      if (!course || course.user_id !== req.user!.userId) {
        throw new AppError(404, 'COURSE_NOT_FOUND', 'Course not found');
      }
      CourseModel.delete(parseInt(req.params.id as string));
      res.json({ success: true, data: { message: 'Course deleted' } });
    } catch (err) {
      next(err);
    }
  },
};
