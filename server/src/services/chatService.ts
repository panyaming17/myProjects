import { getAIService } from './ai/provider-factory';
import { ChatMessageModel } from '../models/chatMessageModel';
import { LessonModel } from '../models/lessonModel';
import { LearningPathModel } from '../models/learningPathModel';
import { CourseModel } from '../models/courseModel';
import { LanguageModel } from '../models/languageModel';
import { buildSystemPrompt } from './ai/prompts/index';
import { SSEConnection } from '../utils/sse';
import { AppError } from '../middleware/errorHandler';

const CHAT_WINDOW_SIZE = 30;

export const chatService = {
  /**
   * Get chat history for a lesson.
   */
  getMessages(lessonId: number, limit = 50, before?: number) {
    const rows = ChatMessageModel.findByLessonId(lessonId, limit, before);
    return rows.reverse().map(r => ({
      id: r.id,
      lessonId: r.lesson_id,
      role: r.role,
      content: r.content,
      audioUrl: r.audio_url,
      correction: r.correction ? JSON.parse(r.correction) : null,
      createdAt: r.created_at,
    }));
  },

  /**
   * Process a chat message with SSE streaming response.
   * This is the core learning interaction.
   */
  async processChatMessage(
    lessonId: number,
    userId: number,
    content: string,
    contentType: 'text' | 'voice',
    sse: SSEConnection
  ): Promise<void> {
    try {
      // 1. Save user message
      const userMsg = ChatMessageModel.create(lessonId, 'user', content);

      // 2. Build chat context
      const messages = await buildChatContext(lessonId, content);

      // 3. Stream AI response
      const aiService = getAIService();
      let fullResponse = '';

      await aiService.chatStream(
        messages,
        {
          onToken: (text: string) => {
            fullResponse += text;
            sse.sendEvent('token', { text });
          },
          onComplete: (completeText: string) => {
            const assistantMsg = ChatMessageModel.create(lessonId, 'assistant', completeText);
            sse.sendEvent('done', {
              messageId: assistantMsg.id,
              role: 'assistant',
            });
          },
          onError: (error: Error) => {
            console.error('[ChatService] AI Error:', error.message);
            sse.sendEvent('error', {
              code: 'AI_ERROR',
              message: error.message,
            });
          },
        },
        { temperature: 0.7, maxTokens: 500 }
      );
    } catch (error: any) {
      console.error('[ChatService] Error:', error.message);
      sse.sendEvent('error', {
        code: 'CHAT_ERROR',
        message: 'Failed to process message. Please try again.',
      });
    }
  },
};

/**
 * Build the chat context for the LLM.
 * Three layers:
 * 1. System prompt (tutor persona + lesson context)
 * 2. Recent messages (sliding window, max 30)
 * 3. Current user message
 */
async function buildChatContext(lessonId: number, newMessage: string) {
  const lesson = LessonModel.findById(lessonId);
  if (!lesson) throw new AppError(404, 'LESSON_NOT_FOUND', 'Lesson not found');

  const path = LearningPathModel.findById(lesson.learning_path_id);
  if (!path) throw new AppError(404, 'PATH_NOT_FOUND', 'Learning path not found');

  const course = CourseModel.findById(path.course_id);
  if (!course) throw new AppError(404, 'COURSE_NOT_FOUND', 'Course not found');

  const language = LanguageModel.findById(course.language_id);
  if (!language) throw new AppError(404, 'LANGUAGE_NOT_FOUND', 'Language not found');

  // Build system prompt
  const previousSummary = await getPreviousLessonSummary(lessonId);
  const systemPrompt = buildSystemPrompt(path.phase, {
    language: language.name,
    level: course.level,
    lessonTitle: lesson.title,
    lessonContent: lesson.content,
    previousLessonSummary: previousSummary,
  });

  // Get recent messages (sliding window)
  const recentMessages = ChatMessageModel.findByLessonId(lessonId, CHAT_WINDOW_SIZE);

  // Assemble: system prompt first, then recent messages, then current message
  return [
    { role: 'system' as const, content: systemPrompt },
    ...recentMessages.reverse().map(m => ({
      role: m.role as 'user' | 'assistant',
      content: m.content,
    })),
    { role: 'user' as const, content: newMessage },
  ];
}

/**
 * Get a brief summary of the previous lesson for context continuity.
 */
async function getPreviousLessonSummary(lessonId: number): Promise<string> {
  const lesson = LessonModel.findById(lessonId);
  if (!lesson) return '';

  // If this is the first lesson in a phase, get summary from previous phase's last lesson
  if (lesson.lesson_order === 1) {
    const path = LearningPathModel.findById(lesson.learning_path_id);
    if (!path) return '';

    const coursePaths = LearningPathModel.findByCourse(path.course_id);
    const prevPath = coursePaths.find(p => p.phase_order === path.phase_order - 1);
    if (!prevPath || prevPath.status !== 'completed') return '';

    const prevLessons = LessonModel.findByLearningPath(prevPath.id);
    if (prevLessons.length === 0) return '';

    const lastLesson = prevLessons[prevLessons.length - 1];
    const messages = ChatMessageModel.findByLessonId(lastLesson.id, 5);
    if (messages.length === 0) return '';

    return `Previous phase "${prevPath.title}" completed. Last discussion: ${messages[messages.length - 1]?.content?.substring(0, 100)}`;
  }

  // Get previous lesson in same phase
  const pathLessons = LessonModel.findByLearningPath(lesson.learning_path_id);
  const prevLesson = pathLessons.find(l => l.lesson_order === lesson.lesson_order - 1);
  if (!prevLesson) return '';

  const messages = ChatMessageModel.findByLessonId(prevLesson.id, 3);
  if (messages.length === 0) return '';

  return `Previous lesson "${prevLesson.title}" completed. Last interaction: ${messages[messages.length - 1]?.content?.substring(0, 150)}`;
}
