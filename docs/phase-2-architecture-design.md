# Phase 2: 系统架构设计文档

> **项目**: AI多语种外语私教学习系统
> **阶段**: 系统架构设计
> **日期**: 2026-07-02
> **状态**: ✅ 完成

---

## 一、技术选型

### 1.1 前端技术栈

| 技术 | 版本 | 用途 | 选型理由 |
|------|------|------|---------|
| Vue | 3.x | 前端框架 | 主流、轻量、Composition API，适合AI辅助生成 |
| Vite | 5.x | 构建工具 | 快速HMR、TypeScript原生支持 |
| TypeScript | 5.x | 类型系统 | 减少运行时错误、提升代码可维护性 |
| Element Plus | 2.x | UI组件库 | 组件丰富、中英文文档完善、响应式友好 |
| Pinia | 2.x | 状态管理 | Vue3官方推荐、简洁、TypeScript原生支持 |
| Vue Router | 4.x | 路由管理 | SPA路由标准方案 |

### 1.2 后端技术栈

| 技术 | 版本 | 用途 | 选型理由 |
|------|------|------|---------|
| Node.js | 20 LTS | 运行时 | 前后端统一语言，个人开发者友好 |
| Express | 4.x | Web框架 | 极简、生态最大、学习成本最低 |
| TypeScript | 5.x | 类型系统 | 与前端一致 |
| better-sqlite3 | 最新 | 数据库驱动 | SQLite同步API、性能优异、零配置 |
| jsonwebtoken | 9.x | JWT认证 | 标准方案 |
| bcryptjs | 2.x | 密码哈希 | 安全存储密码 |

### 1.3 AI能力依赖

| 能力 | 接口方案 | Provider |
|------|---------|---------|
| 大模型对话(LLM) | REST + SSE Streaming | OpenAI GPT-4o / Azure OpenAI |
| 语音合成(TTS) | REST API → 音频文件 | OpenAI TTS / Azure Speech |
| 语音识别(ASR) | REST API | OpenAI Whisper / Azure Speech |
| 语音评测 | REST API | Azure PronunciationAssessment (推荐) / LLM模拟评测 |

### 1.4 浏览器能力依赖

| 能力 | API | 说明 |
|------|-----|------|
| 音频录制 | MediaRecorder API | 录制用户跟读音频 |
| 音频可视化 | Web Audio API (AnalyserNode) | 录音时波形动画 |
| 本地缓存 | LocalStorage | 进度本地缓存、离线恢复 |
| SSE流式 | Fetch API ReadableStream | 接收AI流式回复 |

---

## 二、系统拓扑架构

```
┌─────────────────────────────────────────────────────────┐
│                    浏览器端 (SPA)                        │
│                                                         │
│  ┌──────────┐  ┌──────────┐  ┌────────────────────┐    │
│  │ Vue 3    │  │ Pinia    │  │ MediaRecorder API  │    │
│  │ SPA      │  │ 状态管理  │  │ (录音)             │    │
│  └──────────┘  └──────────┘  └────────────────────┘    │
│  ┌──────────┐  ┌──────────┐  ┌────────────────────┐    │
│  │ Element  │  │ Local    │  │ Fetch + SSE        │    │
│  │ Plus UI  │  │ Storage  │  │ (流式通信)          │    │
│  └──────────┘  └──────────┘  └────────────────────┘    │
└──────────────────────┬──────────────────────────────────┘
                       │  HTTP REST + SSE
                       ▼
┌─────────────────────────────────────────────────────────┐
│                 Express API Server                       │
│                                                         │
│  ┌─────────────────────────────────────────────────┐   │
│  │              Controllers 层 (路由处理)            │   │
│  │  auth | course | lesson | chat | pronunciation   │   │
│  │  test | translation | errorBook | vocabularyBook │   │
│  └──────────────────────┬──────────────────────────┘   │
│                         │                               │
│  ┌──────────────────────▼──────────────────────────┐   │
│  │              Services 层 (业务逻辑)               │   │
│  │  courseService | chatService | testService       │   │
│  │  pronunciationService | progressService          │   │
│  └──────┬──────────────────────────────┬───────────┘   │
│         │                              │               │
│  ┌──────▼──────────┐    ┌──────────────▼───────────┐   │
│  │  AI Service     │    │  Models 层 (数据访问)     │   │
│  │  Layer          │    │                          │   │
│  │  ┌────────────┐ │    │  userModel courseModel   │   │
│  │  │ IAIService │ │    │  lessonModel ...         │   │
│  │  │ (Interface)│ │    └──────────┬───────────────┘   │
│  │  └─────┬──────┘ │               │                   │
│  │  ┌─────┴──────┐ │    ┌──────────▼───────────────┐   │
│  │  │ Factory    │ │    │  SQLite (better-sqlite3)  │   │
│  │  └─┬──┬──┬───┘ │    └──────────────────────────┘   │
│  │    │  │  │     │                                    │
│  │  Mock OpenAI Azure                                  │
│  └────┼──┼──┼─────┘                                    │
└───────┼──┼──┼──────────────────────────────────────────┘
        │  │  │
        ▼  ▼  ▼
  ┌──────────────────┐    ┌──────────────────┐
  │  外部 AI APIs     │    │  文件系统         │
  │  - GPT-4o        │    │  - TTS音频缓存    │
  │  - Whisper       │    │  - 用户录音文件    │
  │  - TTS           │    └──────────────────┘
  │  - Pronunciation │
  └──────────────────┘
```

---

## 三、模块划分

### 3.1 前端模块

```
client/
├── views/           — 页面级组件(12个页面)
├── components/      — 可复用组件
│   ├── common/      — 通用UI组件(~9个)
│   ├── chat/        — 聊天相关组件(~11个)
│   ├── course/      — 课程展示组件(~3个)
│   ├── pronunciation/ — 发音/语音组件(~3个)
│   └── test/        — 测试组件(~7个)
├── composables/     — 组合式函数(~6个)
├── stores/          — Pinia状态管理(4个store)
├── services/        — HTTP API客户端(~8个service)
├── router/          — 路由配置+守卫
├── layouts/         — 布局组件(3种布局)
└── types/           — TypeScript类型定义
```

### 3.2 后端模块

```
server/
├── controllers/     — 请求处理(10个controller)
├── services/        — 业务逻辑层
│   ├── ai/          — AI抽象层(核心)
│   │   ├── iaiservice.interface.ts  — AI接口定义
│   │   ├── provider-factory.ts      — Provider工厂
│   │   ├── mock-service.ts         — 开发Mock
│   │   ├── openai-service.ts       — OpenAI适配
│   │   ├── azure-service.ts        — Azure适配
│   │   └── prompts/                — 系统提示词模板
│   ├── courseService.ts
│   ├── chatService.ts
│   ├── pronunciationService.ts
│   ├── testService.ts
│   ├── translationService.ts
│   └── progressService.ts
├── models/          — 数据访问层(12个model)
├── middleware/       — Express中间件
├── database/
│   ├── migrations/  — SQL迁移文件(13个)
│   └── migrate.ts   — 迁移执行器
├── routes/           — 路由注册(10个route文件)
└── utils/            — 工具函数
```

---

## 四、核心设计决策

### 4.1 AI服务抽象层（适配器模式）

**问题**: 需要调用多种AI能力(LLM/TTS/ASR/VoiceEval)，且不同Provider(OpenAI/Azure)实现不同。

**方案**: 定义 `IAIService` 统一接口，通过工厂模式按环境变量切换具体实现。

```
IAIService
  ├── chatStream()          — LLM流式对话
  ├── chatSync()            — LLM同步对话
  ├── generateSyllabus()    — 课程大纲生成
  ├── generateLessonContent() — 课时内容生成
  ├── textToSpeech()        — TTS语音合成
  ├── speechToText()        — ASR语音识别
  ├── evaluatePronunciation() — 发音评测
  ├── generateTest()        — 测试出题
  ├── gradeTest()           — 自动批改
  ├── translate()           — 翻译
  └── breakDownSentence()   — 句子拆解
```

**优势**: 开发阶段用MockService无需真实API Key，生产切换只需改环境变量。

### 4.2 SSE流式对话（非WebSocket）

**问题**: AI对话回复较长，需要流式输出避免用户等待。

**方案**: 使用Server-Sent Events (SSE) 而非WebSocket。

**理由**:
- 聊天场景是单向推送(AI推送给用户)，不需要双向
- SSE基于HTTP，实现更简单，无需额外库
- 浏览器原生支持自动重连
- Nginx/代理友好

**SSE事件协议**:
```
event: token       → {"text": "部分文本..."}
event: correction  → {"original": "I go", "corrected": "I went"...}
event: audio       → {"url": "/api/audio/tts/xxx.mp3"}
event: done        → {"messageId": 42}
event: error       → {"code": "AI_TIMEOUT", "message": "..."}
```

### 4.3 对话上下文管理（三层策略）

| 层级 | 范围 | 说明 |
|------|------|------|
| Layer 1 | 完整历史 | 所有消息存DB，随时可查 |
| Layer 2 | 滑动窗口 | 最近N=30条消息+System Prompt送LLM，避免Token超限 |
| Layer 3 | 阶段摘要 | 前一个Lesson的摘要注入新Lesson，保持教学连贯性 |

### 4.4 TTS音频缓存

**问题**: 相同文本(如标准发音示范)会重复请求TTS API，浪费费用和时间。

**方案**: `MD5(text + language + speed)` → `/cache/tts/{hash}.mp3`，命中缓存直接返回文件。

### 4.5 认证方案 (MVP简化版)

- 单一JWT Access Token，24小时过期
- 存储在LocalStorage
- 每个请求通过 `Authorization: Bearer <token>` 携带
- 无需refresh token（学生项目简化）

### 4.6 响应式设计断点

| 断点 | 宽度 | 布局策略 |
|------|------|---------|
| Mobile | 0 - 768px | 单列、底部Tab导航、全屏聊天 |
| Tablet | 768px - 1024px | 侧边栏可折叠抽屉 |
| Desktop | 1024px+ | 固定侧边栏、多列布局 |

### 4.7 错误处理策略

| 场景 | 处理方式 |
|------|---------|
| AI API失败 | 重试2次(指数退避)，失败后显示友好提示+重试按钮 |
| 网络断开 | 检测navigator.onLine，消息本地缓存，恢复后发送 |
| 麦克风权限拒绝 | 显示引导UI，告诉用户如何开启权限 |
| AI回复超时 | 45秒无新token视为超时，提示用户重试 |
| 空状态 | 所有列表/区域有空状态设计(EmptyState组件) |
| 加载中 | 骨架屏(Skeleton)或LoadingSpinner |

---

## 五、数据流

### 5.1 主学习流程

```
用户输入文字/语音
    │
    ▼
LessonPage → useChat().sendMessage()
    │
    ▼
chatService.ts → POST /api/v1/lessons/:id/chat (SSE)
    │
    ▼
chatController → chatService.processMessage()
    │
    ▼
chatService:
  1. 从DB加载历史消息
  2. 构建System Prompt(阶段模板 + 课程上下文)
  3. 组装完整消息数组(最近30条)
  4. 调用 IAIService.chatStream()
    │
    ▼
OpenAIService:
  → POST https://api.openai.com/v1/chat/completions (stream=true)
  → 逐token回调 → SSE event: token
  → 检测到语法错误 → SSE event: correction
  → 生成TTS音频 → SSE event: audio
  → 完成 → SSE event: done
    │
    ▼
前端 useSSE():
  → onToken → 追加到ChatMessage显示
  → onCorrection → 显示CorrectionBubble
  → onAudio → 可播放TTS
  → onDone → 保存消息到本地状态
    │
    ▼
保存消息到 chat_messages 表
更新 progress_snapshots
```

### 5.2 发音评测流程

```
用户按住录音按钮
    │
    ▼
useMediaRecorder().start()
  → 请求麦克风权限
  → 显示波形动画(AnalyserNode)
    │
    ▼
用户松开按钮 → useMediaRecorder().stop()
  → 获取音频Blob
    │
    ▼
POST /api/v1/pronunciation/evaluate (multipart/form-data)
  → audio文件 + targetText + language
    │
    ▼
pronunciationController → pronunciationService.evaluate()
  → 保存音频文件
  → ASR识别 → transcription
  → 发音评测 → score + phoneme_scores + feedback
  → 删除临时文件
  → 保存pronunciation_scores记录
    │
    ▼
返回 { transcription, overallScore, phonemeScores, feedback }
    │
    ▼
ScoreDisplay + PhonemeBreakdown 展示
```

---

## 六、安全性考量

| 关注点 | 措施 |
|--------|------|
| 密码存储 | bcrypt哈希，永不明文 |
| API认证 | JWT Token + 过期机制 |
| SQL注入 | better-sqlite3参数化查询 |
| XSS | Vue模板自动转义 |
| AI API Key | 仅存储后端.env，前端不可见 |
| 文件上传 | 限制音频文件大小(最大10MB) |
| 请求频率 | Express rate-limit中间件 |

---

## 七、阶段总结

本阶段完成了以下工作：

1. ✅ 确定了完整的前后端技术栈
2. ✅ 设计了三层系统拓扑架构
3. ✅ 划定了前后端模块边界
4. ✅ 确立了7项核心设计决策(AI抽象层、SSE通信、上下文管理、TTS缓存、认证方案、响应式断点、错误处理)
5. ✅ 梳理了主要数据流(学习流程、发音评测流程)
6. ✅ 评估了安全风险与应对措施

**下一阶段**: Phase 3 详细设计 — 数据库Schema DDL、API接口规范、前端组件详细规格
