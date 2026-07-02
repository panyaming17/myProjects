import { getDb } from '../config/database';

export interface LearningPathRow {
  id: number;
  course_id: number;
  phase: string;
  phase_order: number;
  title: string;
  description: string | null;
  status: string;
  created_at: string;
}

export const LearningPathModel = {
  findById(id: number): LearningPathRow | undefined {
    const db = getDb();
    return db.prepare('SELECT * FROM learning_paths WHERE id = ?').get(id) as LearningPathRow | undefined;
  },

  findByCourse(courseId: number): LearningPathRow[] {
    const db = getDb();
    return db.prepare(
      'SELECT * FROM learning_paths WHERE course_id = ? ORDER BY phase_order'
    ).all(courseId) as LearningPathRow[];
  },

  create(courseId: number, phase: string, phaseOrder: number, title: string, description?: string): LearningPathRow {
    const db = getDb();
    const result = db.prepare(
      'INSERT INTO learning_paths (course_id, phase, phase_order, title, description, status) VALUES (?, ?, ?, ?, ?, ?)'
    ).run(courseId, phase, phaseOrder, title, description || null, phaseOrder === 1 ? 'current' : 'locked');
    return this.findById(result.lastInsertRowid as number)!;
  },

  updateStatus(id: number, status: string): void {
    const db = getDb();
    db.prepare('UPDATE learning_paths SET status = ? WHERE id = ?').run(status, id);
  },

  findByCourseAndPhase(courseId: number, phase: string): LearningPathRow | undefined {
    const db = getDb();
    return db.prepare(
      'SELECT * FROM learning_paths WHERE course_id = ? AND phase = ?'
    ).get(courseId, phase) as LearningPathRow | undefined;
  },
};
