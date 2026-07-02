import { getDb } from '../config/database';

export interface LanguageRow {
  id: number;
  code: string;
  name: string;
  name_zh: string;
  flag_emoji: string | null;
}

export const LanguageModel = {
  findAll(): LanguageRow[] {
    const db = getDb();
    return db.prepare('SELECT * FROM languages ORDER BY id').all() as LanguageRow[];
  },

  findById(id: number): LanguageRow | undefined {
    const db = getDb();
    return db.prepare('SELECT * FROM languages WHERE id = ?').get(id) as LanguageRow | undefined;
  },

  findByCode(code: string): LanguageRow | undefined {
    const db = getDb();
    return db.prepare('SELECT * FROM languages WHERE code = ?').get(code) as LanguageRow | undefined;
  },
};
