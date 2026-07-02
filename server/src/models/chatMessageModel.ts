import { getDb } from '../config/database';

export interface ChatMessageRow {
  id: number;
  lesson_id: number;
  role: 'user' | 'assistant' | 'system';
  content: string;
  audio_url: string | null;
  correction: string | null;
  created_at: string;
}

export const ChatMessageModel = {
  findByLessonId(lessonId: number, limit = 50, before?: number): ChatMessageRow[] {
    const db = getDb();
    let query = 'SELECT * FROM chat_messages WHERE lesson_id = ?';
    const params: any[] = [lessonId];

    if (before) {
      query += ' AND id < ?';
      params.push(before);
    }

    query += ' ORDER BY created_at DESC LIMIT ?';
    params.push(limit);

    return db.prepare(query).all(...params) as ChatMessageRow[];
  },

  create(lessonId: number, role: string, content: string, audioUrl?: string | null, correction?: string | null): ChatMessageRow {
    const db = getDb();
    const result = db.prepare(
      'INSERT INTO chat_messages (lesson_id, role, content, audio_url, correction) VALUES (?, ?, ?, ?, ?)'
    ).run(lessonId, role, content, audioUrl || null, correction || null);
    return db.prepare('SELECT * FROM chat_messages WHERE id = ?').get(result.lastInsertRowid) as ChatMessageRow;
  },

  getRecentByCourse(courseId: number, limit = 5): ChatMessageRow[] {
    const db = getDb();
    return db.prepare(`
      SELECT cm.* FROM chat_messages cm
      JOIN lessons l ON cm.lesson_id = l.id
      JOIN learning_paths lp ON l.learning_path_id = lp.id
      WHERE lp.course_id = ?
      ORDER BY cm.created_at DESC LIMIT ?
    `).all(courseId, limit) as ChatMessageRow[];
  },
};
