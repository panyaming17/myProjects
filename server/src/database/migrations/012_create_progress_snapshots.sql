CREATE TABLE IF NOT EXISTS progress_snapshots (
    id                INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id           INTEGER NOT NULL REFERENCES users(id),
    course_id         INTEGER NOT NULL REFERENCES courses(id),
    completed_lessons INTEGER DEFAULT 0,
    total_lessons     INTEGER DEFAULT 0,
    current_phase     TEXT,
    streak_days       INTEGER DEFAULT 0,
    last_study_date   DATE,
    updated_at        DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, course_id)
);
