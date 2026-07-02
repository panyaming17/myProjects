import fs from 'fs';
import path from 'path';
import { getDb } from '../config/database';

function runMigrations(): void {
  const db = getDb();

  // Create migrations tracking table
  db.exec(`
    CREATE TABLE IF NOT EXISTS _migrations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      filename TEXT NOT NULL UNIQUE,
      executed_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Get list of executed migrations
  const executed = new Set(
    db.prepare('SELECT filename FROM _migrations').all()
      .map((row: any) => row.filename)
  );

  // Get all migration files
  const migrationsDir = path.resolve(__dirname, 'migrations');
  if (!fs.existsSync(migrationsDir)) {
    console.log('[Migrate] No migrations directory found. Skipping.');
    return;
  }

  const files = fs.readdirSync(migrationsDir)
    .filter(f => f.endsWith('.sql'))
    .sort();

  console.log(`[Migrate] Found ${files.length} migration files. ${executed.size} already executed.`);

  // Run pending migrations
  for (const file of files) {
    if (executed.has(file)) {
      continue;
    }

    const sql = fs.readFileSync(path.join(migrationsDir, file), 'utf-8');
    console.log(`[Migrate] Running: ${file}`);

    try {
      db.exec(sql);
      db.prepare('INSERT INTO _migrations (filename) VALUES (?)').run(file);
      console.log(`[Migrate] ✓ ${file}`);
    } catch (err) {
      console.error(`[Migrate] ✗ ${file}: ${(err as Error).message}`);
      process.exit(1);
    }
  }

  console.log('[Migrate] All migrations complete.');
}

// Run directly
runMigrations();
