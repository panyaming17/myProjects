import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import { config } from './index';

let db: Database.Database;

export function getDb(): Database.Database {
  if (!db) {
    const dbPath = path.resolve(config.dbPath);
    const dir = path.dirname(dbPath);

    // Ensure data directory exists
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    db = new Database(dbPath);

    // Enable WAL mode for better concurrent performance
    db.pragma('journal_mode = WAL');
    db.pragma('foreign_keys = ON');

    console.log(`[DB] Connected to SQLite at ${dbPath}`);
  }
  return db;
}

export function closeDb(): void {
  if (db) {
    db.close();
    console.log('[DB] Connection closed');
  }
}
