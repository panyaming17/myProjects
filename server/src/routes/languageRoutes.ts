import { Router } from 'express';
import { getDb } from '../config/database';

const router = Router();

// GET /api/v1/languages - List all languages (public)
router.get('/', (_req, res) => {
  try {
    const db = getDb();
    const rows = db.prepare('SELECT id, code, name, name_zh as nameZh, flag_emoji as flagEmoji FROM languages ORDER BY id').all();
    if (rows.length > 0) {
      res.json({ success: true, data: rows });
      return;
    }
  } catch {
    // Fall back to hardcoded data if DB isn't ready
  }

  // Hardcoded fallback
  res.json({
    success: true,
    data: [
      { id: 1, code: 'en', name: 'English', nameZh: '英语', flagEmoji: '🇬🇧' },
      { id: 2, code: 'ja', name: '日本語', nameZh: '日语', flagEmoji: '🇯🇵' },
      { id: 3, code: 'ko', name: '한국어', nameZh: '韩语', flagEmoji: '🇰🇷' },
      { id: 4, code: 'fr', name: 'Français', nameZh: '法语', flagEmoji: '🇫🇷' },
      { id: 5, code: 'es', name: 'Español', nameZh: '西班牙语', flagEmoji: '🇪🇸' },
    ],
  });
});

export { router as languageRoutes };
