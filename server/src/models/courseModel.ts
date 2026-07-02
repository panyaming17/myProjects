import { getDb } from '../config/database';

export interface CourseRow {
  id: number;
  user_id: number;
  language_id: number;
  level: string;
  status: string;
  syllabus: string | null;
  created_at: string;
  updated_at: string;
}

export const CourseModel = {
  findById(id: number): CourseRow | undefined {
    const db = getDb();
    return db.prepare('SELECT * FROM courses WHERE id = ?').get(id) as CourseRow | undefined;
  },

  findByUser(userId: number): CourseRow[] {
    const db = getDb();
    return db.prepare('SELECT * FROM courses WHERE user_id = ? ORDER BY updated_at DESC').all(userId) as CourseRow[];
  },

  findByUserAndLang(userId: number, languageId: number, level: string): CourseRow | undefined {
    const db = getDb();
    return db.prepare(
      'SELECT * FROM courses WHERE user_id = ? AND language_id = ? AND level = ?'
    ).get(userId, languageId, level) as CourseRow | undefined;
  },

  create(userId: number, languageId: number, level: string, syllabus?: string): CourseRow {
    const db = getDb();
    const result = db.prepare(
      'INSERT INTO courses (user_id, language_id, level, syllabus) VALUES (?, ?, ?, ?)'
    ).run(userId, languageId, level, syllabus || null);
    return this.findById(result.lastInsertRowid as number)!;
  },

  update(id: number, data: { status?: string; syllabus?: string }): CourseRow | undefined {
    const db = getDb();
    const updates: string[] = [];
    const params: any[] = [];
    if (data.status !== undefined) { updates.push('status = ?'); params.push(data.status); }
    if (data.syllabus !== undefined) { updates.push('syllabus = ?'); params.push(data.syllabus); }
    if (updates.length === 0) return this.findById(id);
    updates.push("updated_at = datetime('now')");
    params.push(id);
    db.prepare(`UPDATE courses SET ${updates.join(', ')} WHERE id = ?`).run(...params);
    return this.findById(id);
  },

  delete(id: number): void {
    const db = getDb();
    db.prepare('DELETE FROM courses WHERE id = ?').run(id);
  },
};
