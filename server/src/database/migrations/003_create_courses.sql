CREATE TABLE IF NOT EXISTS courses (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id     INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    language_id INTEGER NOT NULL REFERENCES languages(id),
    level       TEXT NOT NULL CHECK(level IN ('beginner', 'elementary')),
    status      TEXT NOT NULL DEFAULT 'active'
                CHECK(status IN ('active', 'completed', 'paused')),
    syllabus    TEXT,
    created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, language_id, level)
);
