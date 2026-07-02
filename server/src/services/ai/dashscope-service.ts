import { IAIService } from './ai-service.interface';
import {
  AIChatMessage,
  StreamCallbacks,
  CourseOutline,
  PronunciationResult,
  TestQuestion,
  TestGradingResult,
} from '../../types';
import { config } from '../../config';

/**
 * 阿里云百炼 (DashScope) AI Service Adapter
 * 通义千问 LLM + CosyVoice TTS + Paraformer ASR
 *
 * API Docs: https://help.aliyun.com/document_detail/dashscope.html
 * LLM: qwen-turbo / qwen-plus / qwen-max
 * TTS: CosyVoice
 * ASR: Paraformer
 */
export class DashScopeService implements IAIService {
  private apiKey: string;
  private baseUrl: string;
  private model: string;

  constructor() {
    this.apiKey = config.ai.dashscope.apiKey;
    this.baseUrl = 'https://dashscope.aliyuncs.com/api/v1';
    this.model = config.ai.dashscope.model || 'qwen-plus';
  }

  private get headers(): Record<string, string> {
    return {
      'Authorization': `Bearer ${this.apiKey}`,
      'Content-Type': 'application/json',
    };
  }

  // ============ LLM Chat ============

  async chatStream(
    messages: AIChatMessage[],
    callbacks: StreamCallbacks,
    options?: { temperature?: number; maxTokens?: number }
  ): Promise<void> {
    const body = {
      model: this.model,
      input: { messages },
      parameters: {
        result_format: 'message',
        temperature: options?.temperature ?? 0.7,
        max_tokens: options?.maxTokens ?? 1000,
        incremental_output: true, // Enable streaming
      },
    };

    const response = await fetch(`${this.baseUrl}/services/aigc/text-generation/generation`, {
      method: 'POST',
      headers: {
        ...this.headers,
        'X-DashScope-SSE': 'enable',  // Required for streaming mode
      },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const err = await response.text();
      throw new Error(`DashScope LLM error: ${response.status} - ${err}`);
    }

    // DashScope SSE streaming
    const reader = response.body!.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    let fullText = '';

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (line.startsWith('data:')) {
            try {
              const json = JSON.parse(line.slice(5).trim());
              const text = json?.output?.choices?.[0]?.message?.content;
              if (text) {
                fullText += text;
                callbacks.onToken(text);
              }
              // Check if generation is complete
              if (json?.output?.choices?.[0]?.finish_reason === 'stop') {
                callbacks.onComplete(fullText);
                return;
              }
            } catch { /* skip unparseable chunks */ }
          }
        }
      }
    } catch (err: any) {
      callbacks.onError(err);
      return;
    }

    callbacks.onComplete(fullText);
  }

  async chatSync(messages: AIChatMessage[]): Promise<string> {
    const body = {
      model: this.model,
      input: { messages },
      parameters: { result_format: 'message', temperature: 0.3, max_tokens: 500 },
    };

    const response = await fetch(`${this.baseUrl}/services/aigc/text-generation/generation`, {
      method: 'POST',
      headers: this.headers,
      body: JSON.stringify(body),
    });

    const json: any = await response.json();
    return json?.output?.choices?.[0]?.message?.content || '';
  }

  // ============ Course Generation ============

  async generateSyllabus(language: string, level: string, languageName: string): Promise<CourseOutline> {
    const prompt = this.buildSyllabusPrompt(language, level, languageName);
    const result = await this.chatSync([
      { role: 'system', content: 'You are a language curriculum designer. Output valid JSON only.' },
      { role: 'user', content: prompt },
    ]);
    try {
      // Try to parse JSON from response (may be wrapped in markdown code block)
      const jsonMatch = result.match(/```(?:json)?\s*([\s\S]*?)```/) || [null, result];
      return JSON.parse(jsonMatch[1] || result);
    } catch {
      // Fallback: return minimal outline
      return this.fallbackSyllabus(languageName);
    }
  }

  private buildSyllabusPrompt(language: string, level: string, languageName: string): string {
    return `Create a complete ${languageName} (${language}) language learning syllabus for a ${level} student.
Output as JSON:
{
  "phases": [
    {
      "phase": "pronunciation|vocabulary|grammar|dialogue|test",
      "title": "Phase title",
      "description": "Phase description",
      "lessonCount": 3,
      "lessons": [{ "title": "Lesson title", "objectives": ["objective1"] }]
    }
  ]
}
5 phases: pronunciation, vocabulary, grammar, dialogue, test.
Total 20-30 lessons. Output ONLY valid JSON.`;
  }

  private fallbackSyllabus(languageName: string): CourseOutline {
    return {
      phases: [
        { phase: 'pronunciation', title: `${languageName} Pronunciation`, description: 'Pronunciation', lessonCount: 5, lessons: [{ title: 'Alphabet', objectives: ['Alphabet'] }, { title: 'Vowels', objectives: ['Vowels'] }, { title: 'Consonants', objectives: ['Consonants'] }, { title: 'Stress', objectives: ['Stress'] }, { title: 'Review', objectives: ['Review'] }] },
        { phase: 'vocabulary', title: `${languageName} Vocabulary`, description: 'Vocabulary', lessonCount: 5, lessons: [{ title: 'Greetings', objectives: ['Greetings'] }, { title: 'Numbers', objectives: ['Numbers'] }, { title: 'Family', objectives: ['Family'] }, { title: 'Food', objectives: ['Food'] }, { title: 'Review', objectives: ['Review'] }] },
        { phase: 'grammar', title: `${languageName} Grammar`, description: 'Grammar', lessonCount: 5, lessons: [{ title: 'Present', objectives: ['Present'] }, { title: 'Past', objectives: ['Past'] }, { title: 'Future', objectives: ['Future'] }, { title: 'Questions', objectives: ['Questions'] }, { title: 'Review', objectives: ['Review'] }] },
        { phase: 'dialogue', title: `Real-Life ${languageName}`, description: 'Dialogue', lessonCount: 4, lessons: [{ title: 'Restaurant', objectives: ['Restaurant'] }, { title: 'Travel', objectives: ['Travel'] }, { title: 'Shopping', objectives: ['Shopping'] }, { title: 'Chat', objectives: ['Chat'] }] },
        { phase: 'test', title: `Final Test`, description: 'Test', lessonCount: 1, lessons: [{ title: 'Unit Test', objectives: ['All skills'] }] },
      ],
    };
  }

  async generateLessonContent(phase: string, lessonTitle: string, language: string, level: string, previousContext: string): Promise<string> {
    const prompt = `Generate teaching content for a ${level} ${language} lesson: "${lessonTitle}" in the ${phase} phase. Previous: ${previousContext}. Output as JSON with objectives, materials (markdown), exercises, summary.`;
    return this.chatSync([
      { role: 'system', content: 'You are a language curriculum designer. Output valid JSON.' },
      { role: 'user', content: prompt },
    ]);
  }

  // ============ Pronunciation (TTS + ASR) ============

  async textToSpeech(text: string, language: string, speed: 'slow' | 'normal'): Promise<Buffer> {
    // 阿里云 CosyVoice TTS
    // Doc: https://help.aliyun.com/document_detail/cosyvoice.html
    const body = {
      model: 'cosyvoice-v1',
      input: { text },
      parameters: {
        voice: 'longxiaochun', // Default voice
        language_type: language === 'zh' ? 'Chinese' : 'English',
        speech_rate: speed === 'slow' ? 0.8 : 1.0,
        format: 'mp3',
      },
    };

    const response = await fetch(`${this.baseUrl}/services/aigc/multimodal-generation/cosyvoice-v1`, {
      method: 'POST',
      headers: this.headers,
      body: JSON.stringify(body),
    });

    const json: any = await response.json();
    // Response contains audio URL or base64
    if (json?.output?.audio_url) {
      const audioResp = await fetch(json.output.audio_url);
      return Buffer.from(await audioResp.arrayBuffer());
    }
    if (json?.output?.audio_data) {
      return Buffer.from(json.output.audio_data, 'base64');
    }
    throw new Error('TTS generation failed: no audio data in response');
  }

  async speechToText(audioBuffer: Buffer, language: string): Promise<string> {
    // 阿里云 Paraformer ASR
    // Doc: https://help.aliyun.com/document_detail/paraformer.html
    const formData = new FormData();
    formData.append('model', 'paraformer-v1');
    formData.append('file', new Blob([audioBuffer]), 'audio.webm');
    formData.append('parameters', JSON.stringify({ language_hints: [language] }));

    const response = await fetch(`${this.baseUrl}/services/aigc/multimodal-generation/paraformer-v1`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${this.apiKey}` },
      body: formData,
    });

    const json: any = await response.json();
    return json?.output?.text || '';
  }

  async evaluatePronunciation(audioBuffer: Buffer, targetText: string, language: string): Promise<PronunciationResult> {
    // Two-step: ASR transcription + LLM comparison
    const transcription = await this.speechToText(audioBuffer, language);

    const prompt = `Compare the student's pronunciation:
Target: "${targetText}"
Actual spoken: "${transcription}"

Evaluate and output JSON:
{
  "overallScore": 0-100,
  "phonemeScores": [{ "phoneme": "x", "score": 0-100 }],
  "stressFeedback": "feedback",
  "intonationFeedback": "feedback",
  "suggestions": ["tip1", "tip2"]
}`;

    const result = await this.chatSync([
      { role: 'system', content: 'You are a pronunciation expert. Output valid JSON only.' },
      { role: 'user', content: prompt },
    ]);

    try {
      const jsonMatch = result.match(/```(?:json)?\s*([\s\S]*?)```/) || [null, result];
      return JSON.parse(jsonMatch[1] || result);
    } catch {
      return {
        overallScore: 70,
        transcription,
        phonemeScores: [],
        stressFeedback: 'Could not analyze in detail.',
        intonationFeedback: 'Could not analyze in detail.',
        suggestions: ['Try again with clearer audio.'],
      };
    }
  }

  // ============ Tests ============

  async generateTest(language: string, phase: string, coveredTopics: string[], difficulty: string): Promise<TestQuestion[]> {
    const prompt = `Generate a ${difficulty} ${language} test for the ${phase} phase. Topics: ${coveredTopics.join(', ')}. Output JSON array of questions.`;
    const result = await this.chatSync([
      { role: 'system', content: 'You are a test designer. Output valid JSON only.' },
      { role: 'user', content: prompt },
    ]);
    try {
      const jsonMatch = result.match(/```(?:json)?\s*([\s\S]*?)```/) || [null, result];
      return JSON.parse(jsonMatch[1] || result);
    } catch {
      return [
        { index: 0, type: 'multiple_choice', prompt: 'Sample question?', options: ['A', 'B', 'C'], correctAnswer: 'A', points: 10 },
      ];
    }
  }

  async gradeTest(questions: TestQuestion[], userAnswers: string[]): Promise<TestGradingResult> {
    const prompt = `Grade test answers. Questions: ${JSON.stringify(questions)}. Answers: ${JSON.stringify(userAnswers)}. Output TestGradingResult JSON.`;
    const result = await this.chatSync([
      { role: 'system', content: 'You are a test grader. Output valid JSON.' },
      { role: 'user', content: prompt },
    ]);
    try {
      const jsonMatch = result.match(/```(?:json)?\s*([\s\S]*?)```/) || [null, result];
      return JSON.parse(jsonMatch[1] || result);
    } catch {
      return { totalScore: 50, totalPoints: 100, passed: false, gradedQuestions: [], weakPoints: [] };
    }
  }

  // ============ Translation ============

  async translate(text: string, from: string, to: string): Promise<string> {
    const result = await this.chatSync([
      { role: 'system', content: `You are a translator. Translate from ${from} to ${to}. Output ONLY the translation, no explanation.` },
      { role: 'user', content: text },
    ]);
    return result.trim();
  }

  async breakDownSentence(text: string, language: string): Promise<{
    tokens: { word: string; pos: string; lemma: string; translation: string }[];
    structure: string;
  }> {
    const prompt = `Break down this ${language} sentence: "${text}". Output JSON with tokens and structure.`;
    const result = await this.chatSync([
      { role: 'system', content: 'You are a linguist. Output valid JSON.' },
      { role: 'user', content: prompt },
    ]);
    try {
      const jsonMatch = result.match(/```(?:json)?\s*([\s\S]*?)```/) || [null, result];
      return JSON.parse(jsonMatch[1] || result);
    } catch {
      return { tokens: [], structure: 'Unknown' };
    }
  }
}
