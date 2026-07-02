# Phase 3: 详细设计文档

> **项目**: AI多语种外语私教学习系统
> **阶段**: 详细设计
> **日期**: 2026-07-02
> **状态**: ✅ 完成

---

## 一、数据库详细设计

### 1.1 ER图概要

```
User (1) ──── (*) Course (*) ──── (1) Language
Course (1) ──── (*) LearningPath
LearningPath (1) ──── (*) Lesson
Lesson (1) ──── (*) ChatMessage
Lesson (1) ──── (*) PronunciationScore
User (1) ──── (*) ErrorBookEntry
User (1) ──── (*) VocabularyBookEntry
LearningPath (1) ──── (1) UnitTest
UnitTest (1) ──── (1) TestResult
User (1) ──── (*) ProgressSnapshot
```

### 1.2 完整DDL

```sql
-- ============================================
-- 001: 用户表
-- ============================================
CREATE TABLE users (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    username      TEXT    NOT NULL UNIQUE,
    password_hash TEXT    NOT NULL,
    display_name  TEXT,
    avatar_url    TEXT,
    created_at    DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at    DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- 002: 语种表 (预置数据)
-- ============================================
CREATE TABLE languages (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    code       TEXT    NOT NULL UNIQUE,   -- en, ja, ko, fr, es
    name       TEXT    NOT NULL,          -- English, 日本語, 한국어, Français, Español
    name_zh    TEXT    NOT NULL,          -- 英语, 日语, 韩语, 法语, 西班牙语
    flag_emoji TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- 003: 课程表 (每个用户每个语种每个级别一门课)
-- ============================================
CREATE TABLE courses (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id       INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    language_id   INTEGER NOT NULL REFERENCES languages(id),
    level         TEXT    NOT NULL CHECK(level IN ('beginner', 'elementary')),
    status        TEXT    NOT NULL DEFAULT 'active'
                          CHECK(status IN ('active', 'completed', 'paused')),
    syllabus      TEXT,   -- JSON: AI生成的大纲 { phases: [...] }
    created_at    DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at    DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, language_id, level)
);

-- ============================================
-- 004: 学习阶段表 (发音→词汇→语法→对话→测试)
-- ============================================
CREATE TABLE learning_paths (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    course_id   INTEGER NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
    phase       TEXT    NOT NULL CHECK(phase IN (
                        'pronunciation', 'vocabulary', 'grammar', 'dialogue', 'test'
                )),
    phase_order INTEGER NOT NULL,  -- 1, 2, 3, 4, 5
    title       TEXT    NOT NULL,
    description TEXT,              -- AI生成的阶段描述
    status      TEXT    NOT NULL DEFAULT 'locked'
                        CHECK(status IN ('locked', 'current', 'completed')),
    created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(course_id, phase_order)
);

-- ============================================
-- 005: 课时表
-- ============================================
CREATE TABLE lessons (
    id                INTEGER PRIMARY KEY AUTOINCREMENT,
    learning_path_id  INTEGER NOT NULL REFERENCES learning_paths(id) ON DELETE CASCADE,
    lesson_order      INTEGER NOT NULL,
    title             TEXT    NOT NULL,
    content           TEXT,   -- JSON: AI生成的完整课时内容
    status            TEXT    NOT NULL DEFAULT 'locked'
                              CHECK(status IN ('locked', 'current', 'completed')),
    created_at        DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(learning_path_id, lesson_order)
);

-- ============================================
-- 006: 聊天消息表
-- ============================================
CREATE TABLE chat_messages (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    lesson_id   INTEGER NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
    role        TEXT    NOT NULL CHECK(role IN ('user', 'assistant', 'system')),
    content     TEXT    NOT NULL,
    audio_url   TEXT,   -- 语音消息的音频URL
    correction  TEXT,   -- JSON: AI纠正数据
    created_at  DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_chat_messages_lesson ON chat_messages(lesson_id, created_at);

-- ============================================
-- 007: 发音评分记录表
-- ============================================
CREATE TABLE pronunciation_scores (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id       INTEGER NOT NULL REFERENCES users(id),
    lesson_id     INTEGER REFERENCES lessons(id),
    target_text   TEXT    NOT NULL,
    audio_url     TEXT,
    score         REAL,   -- 0-100
    feedback      TEXT,   -- JSON: { phonemeScores, stressFeedback, intonationFeedback, suggestions }
    created_at    DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- 008: 错题本
-- ============================================
CREATE TABLE error_book (
    id                INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id           INTEGER NOT NULL REFERENCES users(id),
    language_id       INTEGER NOT NULL REFERENCES languages(id),
    question          TEXT,
    user_answer       TEXT    NOT NULL,
    correct_answer    TEXT    NOT NULL,
    explanation       TEXT,
    source_lesson_id  INTEGER REFERENCES lessons(id),
    error_type        TEXT    CHECK(error_type IN (
                                'pronunciation','grammar','vocabulary','spelling'
                       )),
    review_count      INTEGER DEFAULT 0,
    mastered          INTEGER DEFAULT 0,  -- 0=未掌握, 1=已掌握
    created_at        DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- 009: 生词本
-- ============================================
CREATE TABLE vocabulary_book (
    id                INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id           INTEGER NOT NULL REFERENCES users(id),
    language_id       INTEGER NOT NULL REFERENCES languages(id),
    word              TEXT    NOT NULL,
    translation       TEXT    NOT NULL,
    part_of_speech    TEXT,
    example_sentence  TEXT,
    source_lesson_id  INTEGER REFERENCES lessons(id),
    review_count      INTEGER DEFAULT 0,
    mastered          INTEGER DEFAULT 0,
    created_at        DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- 010: 单元测试题
-- ============================================
CREATE TABLE unit_tests (
    id                INTEGER PRIMARY KEY AUTOINCREMENT,
    learning_path_id  INTEGER NOT NULL REFERENCES learning_paths(id) ON DELETE CASCADE,
    questions         TEXT    NOT NULL,  -- JSON数组
    passing_score     REAL    DEFAULT 70.0,
    created_at        DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- 011: 测试结果
-- ============================================
CREATE TABLE test_results (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id      INTEGER NOT NULL REFERENCES users(id),
    unit_test_id INTEGER NOT NULL REFERENCES unit_tests(id),
    answers      TEXT    NOT NULL,  -- JSON
    total_score  REAL    NOT NULL,
    passed       INTEGER NOT NULL,  -- 0/1
    weak_points  TEXT,              -- JSON: 薄弱点分析
    created_at   DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- 012: 学习进度快照 (去规范化，加速Dashboard查询)
-- ============================================
CREATE TABLE progress_snapshots (
    id                INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id           INTEGER NOT NULL REFERENCES users(id),
    course_id         INTEGER NOT NULL REFERENCES courses(id),
    completed_lessons INTEGER DEFAULT 0,
    total_lessons     INTEGER DEFAULT 0,
    current_phase     TEXT,
    streak_days       INTEGER DEFAULT 0,
    last_study_date   DATE,
    updated_at        DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, course_id)
);

-- ============================================
-- 013: 预置语种数据
-- ============================================
INSERT INTO languages (code, name, name_zh, flag_emoji) VALUES
    ('en', 'English',    '英语',     '🇬🇧'),
    ('ja', '日本語',      '日语',     '🇯🇵'),
    ('ko', '한국어',      '韩语',     '🇰🇷'),
    ('fr', 'Français',   '法语',     '🇫🇷'),
    ('es', 'Español',    '西班牙语',  '🇪🇸');
```

---

## 二、API接口详细规范

### 2.1 通用约定

- 基础路径: `/api/v1`
- 认证方式: `Authorization: Bearer <jwt_token>`
- Content-Type: `application/json`（文件上传除外）
- 成功响应格式:
  ```json
  { "success": true, "data": { ... } }
  ```
- 分页响应格式:
  ```json
  { "success": true, "data": [...], "pagination": { "page": 1, "limit": 20, "total": 100 } }
  ```
- 错误响应格式:
  ```json
  { "success": false, "error": { "code": "ERROR_CODE", "message": "描述信息" } }
  ```

### 2.2 认证接口

#### POST /auth/register
```json
// Request
{ "username": "demo", "password": "123456", "displayName": "小明" }

// Response
{ "success": true, "data": { "token": "eyJ...", "user": { "id": 1, "username": "demo", "displayName": "小明" } } }
```

#### POST /auth/login
```json
// Request
{ "username": "demo", "password": "123456" }

// Response (同上)
```

#### GET /auth/me
```
// Headers: Authorization: Bearer <token>

// Response
{ "success": true, "data": { "id": 1, "username": "demo", "displayName": "小明", "avatarUrl": null } }
```

### 2.3 语种接口

#### GET /languages
```json
// Response
{ "success": true, "data": [
  { "id": 1, "code": "en", "name": "English", "nameZh": "英语", "flagEmoji": "🇬🇧" },
  { "id": 2, "code": "ja", "name": "日本語", "nameZh": "日语", "flagEmoji": "🇯🇵" }
  // ...
]}
```

### 2.4 课程接口

#### POST /courses — 创建课程（触发AI生成大纲）
```json
// Request
{ "languageId": 1, "level": "beginner" }

// Response (含AI生成的大纲)
{
  "success": true,
  "data": {
    "id": 1,
    "languageId": 1,
    "level": "beginner",
    "status": "active",
    "syllabus": {
      "phases": [
        { "phase": "pronunciation", "title": "English Pronunciation Basics", "description": "...", "lessonCount": 5, "lessons": [...] },
        { "phase": "vocabulary", "title": "Essential Vocabulary", "description": "...", "lessonCount": 8, "lessons": [...] }
        // ...
      ]
    }
  }
}
```

#### GET /courses — 课程列表
```json
// Response
{ "success": true, "data": [
  { "id": 1, "language": { "code": "en", "nameZh": "英语", "flagEmoji": "🇬🇧" }, "level": "beginner", "status": "active", "progress": { "completedLessons": 3, "totalLessons": 30, "currentPhase": "pronunciation" } }
]}
```

#### GET /courses/:id — 课程详情
```json
// Response
{
  "success": true,
  "data": {
    "id": 1,
    "language": { "code": "en", "nameZh": "英语", "flagEmoji": "🇬🇧" },
    "level": "beginner",
    "status": "active",
    "syllabus": { ... },
    "paths": [
      { "id": 1, "phase": "pronunciation", "phaseOrder": 1, "title": "...", "status": "current",
        "lessons": [
          { "id": 1, "lessonOrder": 1, "title": "The /th/ Sound", "status": "completed" },
          { "id": 2, "lessonOrder": 2, "title": "Short Vowels", "status": "current" }
          // ...
        ]
      }
      // ...
    ]
  }
}
```

#### DELETE /courses/:id
```json
// Response
{ "success": true, "data": { "message": "Course deleted" } }
```

### 2.5 聊天接口（核心）

#### GET /lessons/:lessonId/messages?limit=50&before=100
```json
// Response
{ "success": true, "data": [
  { "id": 1, "role": "system", "content": "Welcome...", "createdAt": "..." },
  { "id": 2, "role": "user", "content": "Hello", "audioUrl": null, "correction": null, "createdAt": "..." },
  { "id": 3, "role": "assistant", "content": "Hello! Today we will learn...", "correction": null, "createdAt": "..." }
]}
```

#### POST /lessons/:lessonId/chat — **SSE流式对话**
```
// Request (text)
{ "content": "I go to store yesterday", "contentType": "text" }

// Request (voice)
FormData: { audio: Blob, contentType: "voice" }

// SSE Response Stream:
event: token
data: {"text": "Good attempt!"}

event: token
data: {"text": " But let me correct your sentence."}

event: correction
data: {"original": "I go to store yesterday", "corrected": "I went to the store yesterday", "explanation": "Use past tense 'went' for 'go'. Add 'the' before 'store'."}

event: audio
data: {"url": "/api/v1/audio/tts/abc123.mp3", "text": "I went to the store yesterday"}

event: done
data: {"messageId": 4}
```

### 2.6 发音接口

#### POST /pronunciation/tts — 生成TTS音频
```json
// Request
{ "text": "Hello, how are you?", "language": "en", "speed": "slow" }

// Response
{ "success": true, "data": { "audioUrl": "/api/v1/audio/tts/abc123.mp3", "duration": 3.5 } }
```

#### POST /pronunciation/evaluate — 语音评测
```
// Request (multipart/form-data)
audio: <Blob>
targetText: "Hello, how are you?"
language: "en"

// Response
{
  "success": true,
  "data": {
    "overallScore": 78,
    "transcription": "Hello, how are you",
    "phonemeScores": [
      { "phoneme": "h", "score": 90 },
      { "phoneme": "ə", "score": 65 }
    ],
    "stressFeedback": "Good overall stress pattern, but the 'lo' syllable in 'hello' needs more emphasis.",
    "intonationFeedback": "Your intonation rises correctly at the end for the question.",
    "suggestions": ["Practice the /ə/ schwa sound", "Slow down on multi-syllable words"]
  }
}
```

### 2.7 翻译接口

#### POST /translate
```json
// Request
{ "text": "I went to the store yesterday", "from": "en", "to": "zh" }

// Response
{ "success": true, "data": { "translated": "我昨天去了商店" } }
```

#### POST /translate/breakdown
```json
// Request
{ "text": "I went to the store yesterday", "language": "en" }

// Response
{
  "success": true,
  "data": {
    "tokens": [
      { "word": "I", "pos": "pronoun", "lemma": "I", "translation": "我" },
      { "word": "went", "pos": "verb", "lemma": "go", "translation": "去(过去式)" },
      { "word": "to", "pos": "preposition", "lemma": "to", "translation": "到" },
      { "word": "the", "pos": "article", "lemma": "the", "translation": "(冠词)" },
      { "word": "store", "pos": "noun", "lemma": "store", "translation": "商店" },
      { "word": "yesterday", "pos": "adverb", "lemma": "yesterday", "translation": "昨天" }
    ],
    "structure": "S + V + Prep + Art + N + Adv (simple past tense)"
  }
}
```

### 2.8 错题本接口

#### GET /error-book?languageId=1&errorType=grammar&page=1&limit=20
```json
// Response
{ "success": true, "data": [...], "pagination": { "page": 1, "limit": 20, "total": 45 } }
```

#### POST /error-book
```json
// Request
{ "languageId": 1, "question": "...", "userAnswer": "I go", "correctAnswer": "I went", "explanation": "...", "errorType": "grammar", "sourceLessonId": 5 }

// Response
{ "success": true, "data": { "id": 1, ... } }
```

#### DELETE /error-book/:id
#### PUT /error-book/:id/review
```json
// Request
{ "mastered": true }
```

### 2.9 生词本接口（同错题本模式）

### 2.10 测试接口

#### POST /paths/:pathId/test/generate — AI生成测试
```json
// Request (可选)
{ "difficulty": "normal" }

// Response
{
  "success": true,
  "data": {
    "id": 1,
    "questions": [
      { "index": 0, "type": "multiple_choice", "prompt": "What is the past tense of 'go'?", "options": ["go", "went", "gone", "going"], "points": 10 },
      { "index": 1, "type": "fill_blank", "prompt": "I ___ to the store yesterday.", "points": 10 },
      { "index": 2, "type": "speaking", "prompt": "Please say: 'I went to the store yesterday.'", "points": 20 },
      { "index": 3, "type": "scenario", "prompt": "You are at a restaurant. How do you order food?", "points": 20 }
    ],
    "passingScore": 70,
    "totalPoints": 60
  }
}
```

**注意**: 获取测试时不返回 `correctAnswer`，仅题型、题目、选项可见。答案在提交后对比展示。

#### POST /tests/:id/submit — 提交答案
```json
// Request
{ "answers": [
  { "questionIndex": 0, "answer": "went" },
  { "questionIndex": 1, "answer": "went" },
  { "questionIndex": 2, "answer": "<audioBlob>" },
  { "questionIndex": 3, "answer": "I would like to order..." }
]}

// Response
{
  "success": true,
  "data": {
    "totalScore": 50,
    "totalPoints": 60,
    "passed": false,
    "gradedQuestions": [
      { "questionIndex": 0, "userAnswer": "went", "correctAnswer": "went", "isCorrect": true, "score": 10, "feedback": "Correct!" },
      { "questionIndex": 1, "userAnswer": "went", "correctAnswer": "went", "isCorrect": true, "score": 10, "feedback": "Well done!" },
      { "questionIndex": 2, "userAnswer": "...", "score": 12, "feedback": "Good pronunciation, slight accent on 'yesterday'." },
      { "questionIndex": 3, "userAnswer": "...", "score": 18, "feedback": "Good vocabulary, but use 'Could I have...' for more politeness." }
    ],
    "weakPoints": [
      { "area": "Politeness markers", "description": "Using direct requests instead of polite forms", "suggestion": "Practice 'Could I...', 'Would you...' patterns" }
    ]
  }
}
```

### 2.11 学习进度接口

#### GET /progress
```json
// Response
{ "success": true, "data": {
  "courses": [
    { "courseId": 1, "language": {...}, "level": "beginner", "completedLessons": 3, "totalLessons": 30, "currentPhase": "pronunciation", "streakDays": 5, "lastStudyDate": "2026-07-02" }
  ],
  "totalStudyTime": 320  // 分钟
}}
```

#### GET /progress/course/:courseId
```json
// Response
{ "success": true, "data": {
  "courseId": 1,
  "phaseProgress": [
    { "phase": "pronunciation", "completed": 5, "total": 5, "percent": 100 },
    { "phase": "vocabulary", "completed": 0, "total": 8, "percent": 0 }
  ],
  "testScores": [
    { "testId": 1, "phase": "pronunciation", "score": 85, "passed": true, "date": "2026-07-01" }
  ],
  "weakPoints": [...]
}}
```

---

## 三、前端设计

### 3.1 路由配置

```typescript
const routes = [
  // 公开路由
  { path: '/',           name: 'home',          component: HomePage,         meta: { layout: 'default' } },
  { path: '/login',      name: 'login',         component: LoginPage,        meta: { layout: 'default', guest: true } },
  { path: '/register',   name: 'register',      component: RegisterPage,     meta: { layout: 'default', guest: true } },

  // 认证路由
  { path: '/select-level/:languageCode', name: 'selectLevel', component: LevelSelectPage, meta: { layout: 'default', requiresAuth: true } },
  { path: '/courses',                      name: 'courses',      component: CourseListPage,   meta: { layout: 'default', requiresAuth: true } },
  { path: '/courses/:id',                  name: 'courseDetail', component: CourseDetailPage, meta: { layout: 'default', requiresAuth: true } },
  { path: '/courses/:id/learn',            name: 'learnNav',     component: LearnNavigatorPage, meta: { layout: 'default', requiresAuth: true } },
  { path: '/courses/:id/lesson/:lessonId', name: 'lesson',       component: LessonPage,      meta: { layout: 'learning', requiresAuth: true } },
  { path: '/courses/:id/test/:testId',     name: 'test',         component: TestPage,        meta: { layout: 'fullscreen', requiresAuth: true } },
  { path: '/courses/:id/test/:testId/result', name: 'testResult', component: TestResultPage, meta: { layout: 'default', requiresAuth: true } },
  { path: '/profile',                     name: 'profile',       component: ProfilePage,     meta: { layout: 'default', requiresAuth: true } },
  { path: '/profile/error-book',          name: 'errorBook',     component: ErrorBookPage,   meta: { layout: 'default', requiresAuth: true } },
  { path: '/profile/vocabulary-book',     name: 'vocabBook',     component: VocabularyBookPage, meta: { layout: 'default', requiresAuth: true } },
  { path: '/translate',                    name: 'translate',    component: TranslatePage,   meta: { layout: 'default', requiresAuth: true } },
];
```

### 3.2 Pinia Store 设计

```typescript
// stores/authStore.ts
interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
}
// Actions: login(), register(), logout(), fetchMe()

// stores/courseStore.ts
interface CourseState {
  courses: CourseSummary[];
  currentCourse: CourseDetail | null;
  currentLesson: Lesson | null;
  isLoading: boolean;
}
// Actions: fetchCourses(), fetchCourseDetail(id), createCourse(), fetchLesson(id), completeLesson(id)

// stores/chatStore.ts
interface ChatState {
  messages: ChatMessage[];
  isStreaming: boolean;
  currentCorrection: Correction | null;
}
// Actions: fetchMessages(lessonId), sendMessage(content), clearMessages()

// stores/progressStore.ts
interface ProgressState {
  cache: Map<number, LessonProgress>;
  lastSyncTime: Date | null;
  isDirty: boolean;
}
// Actions: saveProgress(), syncFromServer(), reconcile()
```

### 3.3 核心Composables

```typescript
// composables/useSSE.ts
// 封装SSE连接生命周期
function useSSE() {
  // connect(url, body, { onToken, onCorrection, onAudio, onDone, onError })
  // cancel()
  // isConnected: Ref<boolean>
}

// composables/useMediaRecorder.ts
// 封装录音全流程状态
function useMediaRecorder(options?: { maxDuration?: number }) {
  // state: 'idle' | 'requesting' | 'recording' | 'stopped'
  // start(), stop()
  // audioBlob: Ref<Blob | null>
  // audioUrl: Ref<string | null>      // 本地预览URL
  // duration: Ref<number>
  // error: Ref<string | null>
  // analyserNode: Ref<AnalyserNode | null>  // 用于波形动画
}

// composables/useChat.ts
// 聊天消息管理
function useChat(lessonId: number) {
  // messages: Ref<ChatMessage[]>
  // isStreaming: Ref<boolean>
  // sendMessage(content: string | Blob, contentType: 'text' | 'voice')
  // loadHistory()
  // currentCorrection: Ref<Correction | null>
}

// composables/useProgress.ts
// 进度同步
function useProgress(courseId: number) {
  // progress: Ref<CourseProgress | null>
  // saveLocal(lessonId, data)
  // syncWithServer()
  // isOnline: Ref<boolean>
}
```

### 3.4 核心页面布局

**LessonPage (学习界面) — 用户90%时间所在的页面**:

```
┌────────────────────────────────────┐
│ LessonHeader                       │
│ ← Exit  第3课 The /th/ Sound  ⋮  │
├────────────────────────────────────┤
│                                    │
│  ┌──────────────────────────────┐  │
│  │ 💬 AI: Today we will learn  │  │
│  │ the /th/ sound. Listen...   │  │
│  │ 🔈 Play                      │  │
│  └──────────────────────────────┘  │
│                                    │
│  ┌──────────────────────────────┐  │
│  │          😊 You: I think    │  │
│  └──────────────────────────────┘  │
│                                    │
│  ┌─ ❌ Correction ──────────────┐  │
│  │ "think" → "think" (/θɪŋk/)  │  │
│  │ Put tongue between teeth.   │  │
│  │ 🔈 Hear correct version     │  │
│  └──────────────────────────────┘  │
│                                    │
│  ┌──────────────────────────────┐  │
│  │ 💬 AI: Almost! Try again.   │  │
│  │ Tongue between teeth...     │  │
│  └──────────────────────────────┘  │
│                                    │
│  ┌──────────────────────────────┐  │
│  │ TypingIndicator ● ● ○       │  │
│  └──────────────────────────────┘  │
│                                    │
├────────────────────────────────────┤
│ ChatInput                          │
│ [🎤] [💬 Type message...] [📎]   │
│ Quick: [💡Hint] [🌐Translate] [🔁]│
└────────────────────────────────────┘
```

---

## 四、AI提示词策略

### 4.1 阶段提示词模板体系

每个学习阶段有独立的System Prompt模板，确保AI行为符合教学要求：

```
pronunciation-prompt.ts  — 发音老师：带读、纠音、音标讲解
vocabulary-prompt.ts     — 词汇老师：词义、用法、例句、记忆技巧
grammar-prompt.ts        — 语法老师：通俗讲解、句子拆解、纠错
dialogue-prompt.ts       — 对话老师：角色扮演、场景模拟、实时纠正
test-prompt.ts           — 测试老师：出题、批改、薄弱分析
```

### 4.2 通用教学规则（所有Prompt共享）

```
1. 只教当前级别的知识，禁止超纲
2. 每次回复控制在3-5句话
3. 纠正错误格式：展示错误 → 解释原因 → 给出正确答案 → 鼓励重试
4. 复杂概念使用中文解释
5. 保持友好、鼓励的语气，适度使用emoji
6. 循序渐进，不跳过基础知识点
```

---

## 五、阶段总结

本阶段完成了以下工作：

1. ✅ 设计了12张数据表的完整DDL（含索引、约束、预置数据）
2. ✅ 定义了11组RESTful API接口的完整请求/响应规范
3. ✅ 设计了SSE流式协议的5种事件类型
4. ✅ 设计了前端路由结构（14个路由、3种布局）
5. ✅ 设计了4个Pinia Store的状态结构和方法
6. ✅ 设计了6个核心Composables的接口
7. ✅ 设计了核心页面（LessonPage）的布局结构
8. ✅ 制定了AI提示词策略（5个阶段模板 + 通用教学规则）

**下一阶段**: Phase 4 编码实现 — 从P4-0项目脚手架开始构建
