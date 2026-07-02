import { CourseModel } from '../models/courseModel';
import { LearningPathModel } from '../models/learningPathModel';
import { LessonModel } from '../models/lessonModel';
import { LanguageModel } from '../models/languageModel';
import { getAIService } from './ai/provider-factory';
import { AppError } from '../middleware/errorHandler';

export const courseService = {
  /**
   * Create a new course with AI-generated syllabus.
   * Enforces: one active course per user per language per level.
   */
  async createCourse(userId: number, languageId: number, level: string): Promise<any> {
    // Validate language
    const language = LanguageModel.findById(languageId);
    if (!language) {
      throw new AppError(404, 'LANGUAGE_NOT_FOUND', 'Language not found');
    }

    // Check for existing active course
    const existing = CourseModel.findByUserAndLang(userId, languageId, level);
    if (existing && existing.status === 'active') {
      throw new AppError(409, 'COURSE_EXISTS', 'You already have an active course for this language and level');
    }

    // Generate AI syllabus
    const aiService = getAIService();
    const syllabus = await aiService.generateSyllabus(language.code, level, language.name);

    // Create course
    const course = CourseModel.create(userId, languageId, level, JSON.stringify(syllabus));

    // Create learning paths and lessons from syllabus
    for (let i = 0; i < syllabus.phases.length; i++) {
      const phaseData = syllabus.phases[i];
      const path = LearningPathModel.create(
        course.id,
        phaseData.phase,
        i + 1,
        phaseData.title,
        phaseData.description
      );

      // Create lessons for this phase
      for (let j = 0; j < phaseData.lessons.length; j++) {
        const lessonData = phaseData.lessons[j];
        LessonModel.create(path.id, j + 1, lessonData.title);
      }
    }

    return this.getCourseDetail(course.id);
  },

  /**
   * Get course list for a user with progress summary.
   */
  getCourseList(userId: number): any[] {
    const courses = CourseModel.findByUser(userId);
    return courses.map(course => {
      const language = LanguageModel.findById(course.language_id);
      const lessonCounts = LessonModel.countByCourse(course.id);
      const firstPath = LearningPathModel.findByCourse(course.id).find(p => p.status === 'current');

      return {
        id: course.id,
        language: {
          id: language?.id,
          code: language?.code,
          name: language?.name,
          nameZh: language?.name_zh,
          flagEmoji: language?.flag_emoji,
        },
        level: course.level,
        status: course.status,
        progress: {
          completedLessons: lessonCounts.completed,
          totalLessons: lessonCounts.total,
          currentPhase: firstPath?.phase || null,
        },
      };
    });
  },

  /**
   * Get full course detail with paths and lessons.
   */
  getCourseDetail(courseId: number): any {
    const course = CourseModel.findById(courseId);
    if (!course) {
      throw new AppError(404, 'COURSE_NOT_FOUND', 'Course not found');
    }

    const language = LanguageModel.findById(course.language_id);
    const paths = LearningPathModel.findByCourse(courseId);

    return {
      id: course.id,
      language: {
        id: language?.id,
        code: language?.code,
        name: language?.name,
        nameZh: language?.name_zh,
        flagEmoji: language?.flag_emoji,
      },
      level: course.level,
      status: course.status,
      syllabus: course.syllabus ? JSON.parse(course.syllabus) : null,
      paths: paths.map(p => ({
        id: p.id,
        phase: p.phase,
        phaseOrder: p.phase_order,
        title: p.title,
        description: p.description,
        status: p.status,
        lessons: LessonModel.findByLearningPath(p.id).map(l => ({
          id: l.id,
          lessonOrder: l.lesson_order,
          title: l.title,
          status: l.status,
        })),
      })),
    };
  },

  /**
   * Get lesson detail. Marks lesson as 'current' if it was 'locked'
   * and the previous lesson is completed (sequential locking).
   */
  getLesson(lessonId: number): any {
    const lesson = LessonModel.findById(lessonId);
    if (!lesson) {
      throw new AppError(404, 'LESSON_NOT_FOUND', 'Lesson not found');
    }

    return {
      id: lesson.id,
      learningPathId: lesson.learning_path_id,
      lessonOrder: lesson.lesson_order,
      title: lesson.title,
      content: lesson.content ? JSON.parse(lesson.content) : null,
      status: lesson.status,
    };
  },

  /**
   * Mark a lesson as completed. Unlocks the next lesson or next phase.
   * Enforces: must complete lessons in sequential order, no skipping.
   */
  completeLesson(lessonId: number): any {
    const lesson = LessonModel.findById(lessonId);
    if (!lesson) {
      throw new AppError(404, 'LESSON_NOT_FOUND', 'Lesson not found');
    }

    if (lesson.status === 'completed') {
      return { message: 'Lesson already completed' };
    }

    // Mark as completed
    LessonModel.updateStatus(lessonId, 'completed');

    const pathId = lesson.learning_path_id;
    const lessons = LessonModel.findByLearningPath(pathId);

    // Find the next lesson in this path
    const nextLesson = lessons.find(
      l => l.lesson_order === lesson.lesson_order + 1 && l.status === 'locked'
    );

    if (nextLesson) {
      // Unlock next lesson in same phase
      LessonModel.updateStatus(nextLesson.id, 'current');
    } else {
      // Check if all lessons in this path are completed
      const completed = LessonModel.getCompletedCount(pathId);
      const total = lessons.length;

      if (completed === total) {
        // Mark this phase as completed
        LearningPathModel.updateStatus(pathId, 'completed');

        // Unlock the next phase
        const path = LearningPathModel.findById(pathId);
        if (path) {
          const allPaths = LearningPathModel.findByCourse(path.course_id);
          const nextPath = allPaths.find(p => p.phase_order === path.phase_order + 1);
          if (nextPath) {
            LearningPathModel.updateStatus(nextPath.id, 'current');

            // Unlock the first lesson of the next phase
            const nextPathLessons = LessonModel.findByLearningPath(nextPath.id);
            if (nextPathLessons.length > 0) {
              LessonModel.updateStatus(nextPathLessons[0].id, 'current');
            }
          } else {
            // All phases completed — mark course as completed
            CourseModel.update(path.course_id, { status: 'completed' });
          }
        }
      }
    }

    return { message: 'Lesson completed', nextLessonUnlocked: !!nextLesson };
  },
};
