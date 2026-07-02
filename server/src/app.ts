import express from 'express';
import cors from 'cors';
import path from 'path';
import { config } from './config';
import { getDb, closeDb } from './config/database';
import { errorHandler } from './middleware/errorHandler';
import { authRoutes } from './routes/authRoutes';
import { courseRoutes } from './routes/courseRoutes';
import { lessonRoutes } from './routes/lessonRoutes';
import { chatRoutes } from './routes/chatRoutes';
import { pronunciationRoutes } from './routes/pronunciationRoutes';
import { testRoutes } from './routes/testRoutes';
import { translationRoutes } from './routes/translationRoutes';
import { errorBookRoutes } from './routes/errorBookRoutes';
import { vocabularyBookRoutes } from './routes/vocabularyBookRoutes';
import { progressRoutes } from './routes/progressRoutes';
import { languageRoutes } from './routes/languageRoutes';

const app = express();

// ----- Middleware -----
app.use(cors({ origin: config.cors.origin, credentials: true }));
app.use(express.json({ limit: '1mb' }));

// Serve static files (cached TTS audio, uploaded recordings)
app.use('/api/v1/audio', express.static(path.resolve(__dirname, '../cache/tts')));
app.use('/api/v1/audio/upload', express.static(path.resolve(__dirname, '../uploads')));

// ----- Health Check -----
app.get('/api/v1/health', (_req, res) => {
  res.json({ success: true, data: { status: 'ok', timestamp: new Date().toISOString() } });
});

// ----- API Routes -----
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/languages', languageRoutes);
app.use('/api/v1/courses', courseRoutes);
app.use('/api/v1/lessons', lessonRoutes);
app.use('/api/v1/chat', chatRoutes);
app.use('/api/v1/pronunciation', pronunciationRoutes);
app.use('/api/v1/tests', testRoutes);
app.use('/api/v1/translate', translationRoutes);
app.use('/api/v1/error-book', errorBookRoutes);
app.use('/api/v1/vocabulary-book', vocabularyBookRoutes);
app.use('/api/v1/progress', progressRoutes);

// ----- Production: Serve frontend static files -----
if (config.nodeEnv === 'production') {
  const clientDist = path.resolve(__dirname, '../../client/dist');
  app.use(express.static(clientDist));
  // SPA fallback: all non-API routes serve index.html
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/')) return next();
    res.sendFile(path.join(clientDist, 'index.html'));
  });
  console.log('[Server] Serving frontend from:', clientDist);
}

// ----- Error Handler -----
app.use(errorHandler);

// ----- Start Server -----
const server = app.listen(config.port, () => {
  console.log(`[Server] Running on http://localhost:${config.port}`);
  console.log(`[Server] Environment: ${config.nodeEnv}`);
  console.log(`[Server] AI Provider: ${config.ai.provider}`);

  // Initialize database connection
  getDb();
});

// ----- Graceful Shutdown -----
process.on('SIGINT', () => {
  console.log('\n[Server] Shutting down...');
  closeDb();
  server.close();
  process.exit(0);
});

process.on('SIGTERM', () => {
  closeDb();
  server.close();
  process.exit(0);
});

export default app;
