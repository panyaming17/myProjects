CREATE TABLE IF NOT EXISTS unit_tests (
    id                INTEGER PRIMARY KEY AUTOINCREMENT,
    learning_path_id  INTEGER NOT NULL REFERENCES learning_paths(id) ON DELETE CASCADE,
    questions         TEXT NOT NULL,
    passing_score     REAL DEFAULT 70.0,
    created_at        DATETIME DEFAULT CURRENT_TIMESTAMP
);
