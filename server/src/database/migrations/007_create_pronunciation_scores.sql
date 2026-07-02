CREATE TABLE IF NOT EXISTS pronunciation_scores (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id       INTEGER NOT NULL REFERENCES users(id),
    lesson_id     INTEGER REFERENCES lessons(id),
    target_text   TEXT NOT NULL,
    audio_url     TEXT,
    score         REAL,
    feedback      TEXT,
    created_at    DATETIME DEFAULT CURRENT_TIMESTAMP
);
