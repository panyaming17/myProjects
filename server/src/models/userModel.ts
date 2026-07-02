import { getDb } from '../config/database';

export interface UserRow {
  id: number;
  username: string;
  password_hash: string;
  display_name: string | null;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface UserPublic {
  id: number;
  username: string;
  displayName: string | null;
  avatarUrl: string | null;
  createdAt: string;
}

function toPublic(row: UserRow): UserPublic {
  return {
    id: row.id,
    username: row.username,
    displayName: row.display_name,
    avatarUrl: row.avatar_url,
    createdAt: row.created_at,
  };
}

export const UserModel = {
  findById(id: number): UserRow | undefined {
    const db = getDb();
    return db.prepare('SELECT * FROM users WHERE id = ?').get(id) as UserRow | undefined;
  },

  findByUsername(username: string): UserRow | undefined {
    const db = getDb();
    return db.prepare('SELECT * FROM users WHERE username = ?').get(username) as UserRow | undefined;
  },

  create(username: string, passwordHash: string, displayName?: string): UserRow {
    const db = getDb();
    const result = db.prepare(
      'INSERT INTO users (username, password_hash, display_name) VALUES (?, ?, ?)'
    ).run(username, passwordHash, displayName || null);
    return this.findById(result.lastInsertRowid as number)!;
  },

  update(id: number, data: { displayName?: string; avatarUrl?: string }): UserRow | undefined {
    const db = getDb();
    const updates: string[] = [];
    const params: any[] = [];

    if (data.displayName !== undefined) {
      updates.push('display_name = ?');
      params.push(data.displayName);
    }
    if (data.avatarUrl !== undefined) {
      updates.push('avatar_url = ?');
      params.push(data.avatarUrl);
    }

    if (updates.length === 0) return this.findById(id);

    updates.push("updated_at = datetime('now')");
    params.push(id);

    db.prepare(`UPDATE users SET ${updates.join(', ')} WHERE id = ?`).run(...params);
    return this.findById(id);
  },

  toPublic,

  exists(username: string): boolean {
    const db = getDb();
    const row = db.prepare('SELECT 1 FROM users WHERE username = ?').get(username);
    return !!row;
  },
};
