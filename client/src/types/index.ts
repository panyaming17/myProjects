// ========================================
// Frontend TypeScript Types
// ========================================

export interface User {
  id: number;
  username: string;
  displayName: string | null;
  avatarUrl: string | null;
  createdAt: string;
}

export interface Language {
  id: number;
  code: string;
  name: string;
  nameZh: string;
  flagEmoji: string | null;
}

export interface CourseSummary {
  id: number;
  language: Language;
  level: string;
  status: string;
  progress: {
    completedLessons: number;
    totalLessons: number;
    currentPhase: string | null;
  };
}

export interface CourseDetail {
  id: number;
  language: Language;
  level: string;
  status: string;
  syllabus: CourseOutline | null;
  paths: LearningPathWithLessons[];
}

export interface LearningPathWithLessons {
  id: number;
  phase: string;
  phaseOrder: number;
  title: string;
  description: string | null;
  status: string;
  lessons: LessonSummary[];
}

export interface LessonSummary {
  id: number;
  lessonOrder: number;
  title: string;
  status: string;
}

export interface Lesson {
  id: number;
  learningPathId: number;
  lessonOrder: number;
  title: string;
  content: string | null;
  status: string;
}

export interface ChatMessage {
  id: number;
  lessonId: number;
  role: 'user' | 'assistant' | 'system';
  content: string;
  audioUrl: string | null;
  correction: Correction | null;
  createdAt: string;
}

export interface Correction {
  original: string;
  corrected: string;
  explanation: string;
}

export interface PronunciationResult {
  overallScore: number;
  transcription: string;
  phonemeScores: { phoneme: string; score: number }[];
  stressFeedback: string;
  intonationFeedback: string;
  suggestions: string[];
}

export interface TestQuestion {
  index: number;
  type: 'multiple_choice' | 'fill_blank' | 'speaking' | 'scenario';
  prompt: string;
  options?: string[];
  correctAnswer?: string;
  points: number;
}

export interface UnitTest {
  id: number;
  learningPathId: number;
  questions: TestQuestion[];
  passingScore: number;
}

export interface GradedQuestion {
  questionIndex: number;
  userAnswer: string;
  correctAnswer: string;
  isCorrect: boolean;
  score: number;
  feedback: string;
}

export interface TestGradingResult {
  totalScore: number;
  totalPoints: number;
  passed: boolean;
  gradedQuestions: GradedQuestion[];
  weakPoints: WeakPoint[];
}

export interface WeakPoint {
  area: string;
  description: string;
  suggestion: string;
}

export interface ErrorBookEntry {
  id: number;
  userId: number;
  languageId: number;
  question: string | null;
  userAnswer: string;
  correctAnswer: string;
  explanation: string | null;
  sourceLessonId: number | null;
  errorType: string | null;
  reviewCount: number;
  mastered: boolean;
  createdAt: string;
}

export interface VocabularyEntry {
  id: number;
  userId: number;
  languageId: number;
  word: string;
  translation: string;
  partOfSpeech: string | null;
  exampleSentence: string | null;
  sourceLessonId: number | null;
  reviewCount: number;
  mastered: boolean;
  createdAt: string;
}

export interface CourseOutline {
  phases: {
    phase: string;
    title: string;
    description: string;
    lessonCount: number;
    lessons: { title: string; objectives: string[] }[];
  }[];
}

export interface CourseProgress {
  courseId: number;
  completedLessons: number;
  totalLessons: number;
  currentPhase: string | null;
  streakDays: number;
  lastStudyDate: string | null;
}

export interface ApiResponse<T> {
  success: true;
  data: T;
  pagination?: {
    page: number;
    limit: number;
    total: number;
  };
}

export type StreamCallback = (text: string) => void;
