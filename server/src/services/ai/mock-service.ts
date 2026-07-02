import { IAIService } from './ai-service.interface';
import {
  AIChatMessage,
  StreamCallbacks,
  CourseOutline,
  PronunciationResult,
  TestQuestion,
  TestGradingResult,
} from '../../types';

/**
 * Mock AI Service for development and testing.
 * Returns realistic canned responses without calling any external API.
 */
export class MockAIService implements IAIService {
  // ----- LLM Chat -----
  async chatStream(
    messages: AIChatMessage[],
    callbacks: StreamCallbacks,
    _options?: { temperature?: number; maxTokens?: number }
  ): Promise<void> {
    const lastUserMsg = messages.filter(m => m.role === 'user').pop();
    const userText = lastUserMsg?.content || '';

    // Simulate a realistic AI tutor response
    const response = this.getMockResponse(userText);
    let fullText = '';

    // Simulate streaming by splitting into words
    const words = response.split(' ');
    for (let i = 0; i < words.length; i++) {
      const chunk = (i === 0 ? '' : ' ') + words[i];
      fullText += chunk;
      callbacks.onToken(chunk);
      // Simulate network delay
      await this.delay(50 + Math.random() * 100);
    }

    callbacks.onComplete(fullText);
  }

  async chatSync(messages: AIChatMessage[]): Promise<string> {
    const lastUserMsg = messages.filter(m => m.role === 'user').pop();
    return this.getMockResponse(lastUserMsg?.content || '');
  }

  private getMockResponse(userText: string): string {
    if (userText.toLowerCase().includes('hello') || userText.includes('你好')) {
      return "Hello! Welcome to your language lesson. Today we'll practice pronunciation. Are you ready to start? 😊";
    }
    if (userText.toLowerCase().includes('thank')) {
      return "You're welcome! You're doing great. Keep practicing and you'll improve quickly! 💪";
    }
    return "Great attempt! Let me help you improve. Try to focus on the pronunciation of each syllable. Remember, practice makes perfect! 🎯 Keep going — you're making good progress.";
  }

  // ----- Course Generation -----
  async generateSyllabus(language: string, level: string, languageName: string): Promise<CourseOutline> {
    return {
      phases: [
        {
          phase: 'pronunciation',
          title: `${languageName} Pronunciation Basics`,
          description: `Master the fundamental sounds and pronunciation rules of ${languageName}.`,
          lessonCount: 5,
          lessons: [
            { title: 'Alphabet & Sounds', objectives: ['Learn the alphabet', 'Practice individual sounds'] },
            { title: 'Vowels', objectives: ['Master vowel sounds', 'Distinguish short and long vowels'] },
            { title: 'Consonants', objectives: ['Practice consonant sounds', 'Learn consonant clusters'] },
            { title: 'Tones & Stress', objectives: ['Understand word stress', 'Practice sentence intonation'] },
            { title: 'Pronunciation Review', objectives: ['Review all sounds', 'Full sentence practice'] },
          ],
        },
        {
          phase: 'vocabulary',
          title: `Essential ${languageName} Vocabulary`,
          description: `Build your core vocabulary with the most frequently used words.`,
          lessonCount: 8,
          lessons: [
            { title: 'Greetings & Introductions', objectives: ['Learn basic greetings', 'Introduce yourself'] },
            { title: 'Numbers & Counting', objectives: ['Learn numbers 1-100', 'Tell time and dates'] },
            { title: 'Colors & Descriptions', objectives: ['Learn color names', 'Describe objects'] },
            { title: 'Family & People', objectives: ['Family member terms', 'Describing people'] },
            { title: 'Food & Drinks', objectives: ['Food vocabulary', 'Ordering at restaurants'] },
            { title: 'Daily Activities', objectives: ['Common verbs', 'Daily routine phrases'] },
            { title: 'Places & Directions', objectives: ['Location words', 'Giving directions'] },
            { title: 'Vocabulary Review', objectives: ['Review all topics', 'Vocabulary quiz'] },
          ],
        },
        {
          phase: 'grammar',
          title: `${languageName} Grammar Fundamentals`,
          description: 'Learn essential grammar structures through clear explanations and examples.',
          lessonCount: 6,
          lessons: [
            { title: 'Sentence Structure', objectives: ['Basic word order', 'Subject-Verb-Object'] },
            { title: 'Present Tense', objectives: ['Present simple', 'Present continuous'] },
            { title: 'Past Tense', objectives: ['Past simple', 'Irregular verbs'] },
            { title: 'Future & Modals', objectives: ['Future forms', 'Can/Must/Should'] },
            { title: 'Questions & Negatives', objectives: ['Form questions', 'Make negative sentences'] },
            { title: 'Grammar Review', objectives: ['Review all tenses', 'Mixed practice'] },
          ],
        },
        {
          phase: 'dialogue',
          title: `${languageName} Real-Life Conversations`,
          description: 'Practice speaking in realistic everyday scenarios.',
          lessonCount: 4,
          lessons: [
            { title: 'At the Restaurant', objectives: ['Order food', 'Ask about the menu'] },
            { title: 'Travel & Airport', objectives: ['Check in', 'Ask for directions'] },
            { title: 'Shopping', objectives: ['Ask prices', 'Describe what you want'] },
            { title: 'Daily Chat', objectives: ['Small talk', 'Express opinions'] },
          ],
        },
        {
          phase: 'test',
          title: `Final Assessment`,
          description: 'Comprehensive test covering all material.',
          lessonCount: 1,
          lessons: [
            { title: 'Unit Test', objectives: ['Test all skills', 'Identify weak areas'] },
          ],
        },
      ],
    };
  }

  async generateLessonContent(phase: string, lessonTitle: string, _language: string, _level: string, _previousContext: string): Promise<string> {
    const content = {
      objectives: [`Learn about ${lessonTitle}`, `Practice ${lessonTitle}`],
      materials: `## ${lessonTitle}\n\nWelcome to this lesson about ${lessonTitle}! This is part of the ${phase} phase.\n\n### Key Points\n- Important concept 1\n- Important concept 2\n\n### Examples\n1. Example sentence one\n2. Example sentence two\n\n### Practice\nTry to use what you've learned in the exercises below.`,
      exercises: ['Exercise 1', 'Exercise 2'],
      summary: `In this lesson, we covered ${lessonTitle}.`,
    };
    return JSON.stringify(content);
  }

  // ----- Pronunciation -----
  async textToSpeech(_text: string, _language: string, _speed: 'slow' | 'normal'): Promise<Buffer> {
    // Return a tiny silent audio buffer (actual TTS requires API call)
    return Buffer.from('mock-tts-audio-data');
  }

  async speechToText(_audioBuffer: Buffer, _language: string): Promise<string> {
    return 'This is a mock transcription of the user audio.';
  }

  async evaluatePronunciation(_audioBuffer: Buffer, targetText: string, _language: string): Promise<PronunciationResult> {
    return {
      overallScore: 82,
      transcription: targetText,
      phonemeScores: [
        { phoneme: 'h', score: 90 },
        { phoneme: 'ə', score: 75 },
        { phoneme: 'l', score: 85 },
        { phoneme: 'oʊ', score: 78 },
      ],
      stressFeedback: 'Good stress pattern overall. Slightly more emphasis needed on the first syllable.',
      intonationFeedback: 'Natural intonation. Keep practicing the rising tone at the end of questions.',
      suggestions: [
        'Slow down slightly for better clarity',
        'Practice the vowel sound in the second syllable',
      ],
    };
  }

  // ----- Test Generation & Grading -----
  async generateTest(_language: string, _phase: string, _coveredTopics: string[], _difficulty: string): Promise<TestQuestion[]> {
    return [
      {
        index: 0,
        type: 'multiple_choice',
        prompt: 'What is the correct way to say "Hello" in a formal setting?',
        options: ['Hi!', 'Hello, how are you?', 'Hey there!', 'Yo!'],
        correctAnswer: 'Hello, how are you?',
        points: 10,
      },
      {
        index: 1,
        type: 'fill_blank',
        prompt: 'Complete the sentence: I ___ to the store yesterday.',
        correctAnswer: 'went',
        points: 10,
      },
      {
        index: 2,
        type: 'speaking',
        prompt: 'Please read aloud: "The weather is beautiful today."',
        points: 20,
      },
      {
        index: 3,
        type: 'scenario',
        prompt: 'You are at a restaurant. The waiter asks: "What would you like to order?" How do you respond?',
        points: 20,
      },
    ];
  }

  async gradeTest(questions: TestQuestion[], userAnswers: string[]): Promise<TestGradingResult> {
    const gradedQuestions = questions.map((q, i) => {
      const isCorrect = q.correctAnswer
        ? userAnswers[i]?.toLowerCase().trim() === q.correctAnswer.toLowerCase().trim()
        : true; // speaking/scenario always gets partial credit
      return {
        questionIndex: i,
        userAnswer: userAnswers[i] || '',
        correctAnswer: q.correctAnswer || 'Open-ended',
        isCorrect,
        score: isCorrect ? q.points : Math.floor(q.points * 0.3),
        feedback: isCorrect ? 'Correct! Well done.' : 'Good attempt. Review the correct answer and try again.',
      };
    });

    const totalScore = gradedQuestions.reduce((sum, gq) => sum + gq.score, 0);
    const totalPoints = questions.reduce((sum, q) => sum + q.points, 0);

    return {
      totalScore,
      totalPoints,
      passed: (totalScore / totalPoints) * 100 >= 70,
      gradedQuestions,
      weakPoints: [
        {
          area: 'Grammar - Past Tense',
          description: 'Some difficulty with irregular past tense verbs',
          suggestion: 'Practice common irregular verbs: go→went, buy→bought, see→saw',
        },
      ],
    };
  }

  // ----- Translation -----
  async translate(text: string, from: string, to: string): Promise<string> {
    const mockTranslations: Record<string, string> = {
      'hello': '你好',
      'thank you': '谢谢',
      'goodbye': '再见',
    };
    return mockTranslations[text.toLowerCase()] || `[Mock translation: ${text} (${from}→${to})]`;
  }

  async breakDownSentence(text: string, language: string): Promise<{
    tokens: { word: string; pos: string; lemma: string; translation: string }[];
    structure: string;
  }> {
    const tokens = text.split(' ').map(word => ({
      word,
      pos: 'unknown',
      lemma: word.toLowerCase(),
      translation: `[${word}]`,
    }));
    return {
      tokens,
      structure: 'S + V + O (simple sentence)',
    };
  }

  // ----- Helper -----
  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}
