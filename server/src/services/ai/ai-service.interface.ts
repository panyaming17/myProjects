import {
  AIChatMessage,
  StreamCallbacks,
  CourseOutline,
  PronunciationResult,
  TestQuestion,
  TestGradingResult,
} from '../../types';

/**
 * Unified AI Service Interface.
 * All AI capabilities (LLM, TTS, ASR, Voice Eval) are abstracted behind this
 * interface so providers (OpenAI, Azure, Mock) can be swapped without changing
 * any business logic.
 */
export interface IAIService {
  // ----- LLM Chat -----
  /** Stream an AI chat response, calling onToken for each text chunk */
  chatStream(
    messages: AIChatMessage[],
    callbacks: StreamCallbacks,
    options?: { temperature?: number; maxTokens?: number }
  ): Promise<void>;

  /** Synchronous chat for simple Q&A */
  chatSync(messages: AIChatMessage[]): Promise<string>;

  // ----- Course Generation -----
  /** Generate a full course syllabus for the given language and level */
  generateSyllabus(
    language: string,
    level: string,
    languageName: string
  ): Promise<CourseOutline>;

  /** Generate content for a specific lesson */
  generateLessonContent(
    phase: string,
    lessonTitle: string,
    language: string,
    level: string,
    previousContext: string
  ): Promise<string>;

  // ----- Pronunciation -----
  /** Convert text to speech, returns audio buffer */
  textToSpeech(
    text: string,
    language: string,
    speed: 'slow' | 'normal'
  ): Promise<Buffer>;

  /** Convert speech audio to text */
  speechToText(audioBuffer: Buffer, language: string): Promise<string>;

  /** Evaluate pronunciation quality */
  evaluatePronunciation(
    audioBuffer: Buffer,
    targetText: string,
    language: string
  ): Promise<PronunciationResult>;

  // ----- Test Generation & Grading -----
  /** Generate a unit test */
  generateTest(
    language: string,
    phase: string,
    coveredTopics: string[],
    difficulty: string
  ): Promise<TestQuestion[]>;

  /** Grade test answers */
  gradeTest(
    questions: TestQuestion[],
    userAnswers: string[]
  ): Promise<TestGradingResult>;

  // ----- Translation -----
  /** Translate text between languages */
  translate(text: string, from: string, to: string): Promise<string>;

  /** Break down a sentence into tokens with analysis */
  breakDownSentence(
    text: string,
    language: string
  ): Promise<{
    tokens: { word: string; pos: string; lemma: string; translation: string }[];
    structure: string;
  }>;
}
