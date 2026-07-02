CREATE TABLE IF NOT EXISTS test_results (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id      INTEGER NOT NULL REFERENCES users(id),
    unit_test_id INTEGER NOT NULL REFERENCES unit_tests(id),
    answers      TEXT NOT NULL,
    total_score  REAL NOT NULL,
    passed       INTEGER NOT NULL,
    weak_points  TEXT,
    created_at   DATETIME DEFAULT CURRENT_TIMESTAMP
);
