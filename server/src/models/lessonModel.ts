import { getDb } from '../config/database';

export interface LessonRow {
  id: number;
  learning_path_id: number;
  lesson_order: number;
  title: string;
  content: string | null;
  status: string;
  created_at: string;
}

export const LessonModel = {
  findById(id: number): LessonRow | undefined {
    const db = getDb();
    return db.prepare('SELECT * FROM lessons WHERE id = ?').get(id) as LessonRow | undefined;
  },

  findByLearningPath(pathId: number): LessonRow[] {
    const db = getDb();
    return db.prepare(
      'SELECT * FROM lessons WHERE learning_path_id = ? ORDER BY lesson_order'
    ).all(pathId) as LessonRow[];
  },

  create(pathId: number, lessonOrder: number, title: string, content?: string): LessonRow {
    const db = getDb();
    const status = lessonOrder === 1 ? 'current' : 'locked';
    const result = db.prepare(
      'INSERT INTO lessons (learning_path_id, lesson_order, title, content, status) VALUES (?, ?, ?, ?, ?)'
    ).run(pathId, lessonOrder, title, content || null, status);
    return this.findById(result.lastInsertRowid as number)!;
  },

  updateStatus(id: number, status: string): void {
    const db = getDb();
    db.prepare('UPDATE lessons SET status = ? WHERE id = ?').run(status, id);
  },

  getCompletedCount(pathId: number): number {
    const db = getDb();
    const row = db.prepare(
      'SELECT COUNT(*) as count FROM lessons WHERE learning_path_id = ? AND status = ?'
    ).get(pathId, 'completed') as { count: number };
    return row.count;
  },

  getTotalCount(pathId: number): number {
    const db = getDb();
    const row = db.prepare(
      'SELECT COUNT(*) as count FROM lessons WHERE learning_path_id = ?'
    ).get(pathId) as { count: number };
    return row.count;
  },

  countByCourse(courseId: number): { completed: number; total: number } {
    const db = getDb();
    const row = db.prepare(`
      SELECT
        COALESCE(SUM(CASE WHEN l.status = 'completed' THEN 1 ELSE 0 END), 0) as completed,
        COUNT(*) as total
      FROM lessons l
      JOIN learning_paths lp ON l.learning_path_id = lp.id
      WHERE lp.course_id = ?
    `).get(courseId) as { completed: number; total: number };
    return { completed: row.completed, total: row.total };
  },
};
