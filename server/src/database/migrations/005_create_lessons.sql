CREATE TABLE IF NOT EXISTS lessons (
    id                INTEGER PRIMARY KEY AUTOINCREMENT,
    learning_path_id  INTEGER NOT NULL REFERENCES learning_paths(id) ON DELETE CASCADE,
    lesson_order      INTEGER NOT NULL,
    title             TEXT NOT NULL,
    content           TEXT,
    status            TEXT NOT NULL DEFAULT 'locked'
                      CHECK(status IN ('locked', 'current', 'completed')),
    created_at        DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(learning_path_id, lesson_order)
);
