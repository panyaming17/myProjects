CREATE TABLE IF NOT EXISTS learning_paths (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    course_id   INTEGER NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
    phase       TEXT NOT NULL CHECK(phase IN (
                    'pronunciation', 'vocabulary', 'grammar', 'dialogue', 'test'
                )),
    phase_order INTEGER NOT NULL,
    title       TEXT NOT NULL,
    description TEXT,
    status      TEXT NOT NULL DEFAULT 'locked'
                CHECK(status IN ('locked', 'current', 'completed')),
    created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(course_id, phase_order)
);
