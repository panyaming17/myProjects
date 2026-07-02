CREATE TABLE IF NOT EXISTS error_book (
    id                INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id           INTEGER NOT NULL REFERENCES users(id),
    language_id       INTEGER NOT NULL REFERENCES languages(id),
    question          TEXT,
    user_answer       TEXT NOT NULL,
    correct_answer    TEXT NOT NULL,
    explanation       TEXT,
    source_lesson_id  INTEGER REFERENCES lessons(id),
    error_type        TEXT CHECK(error_type IN (
                          'pronunciation', 'grammar', 'vocabulary', 'spelling'
                      )),
    review_count      INTEGER DEFAULT 0,
    mastered          INTEGER DEFAULT 0,
    created_at        DATETIME DEFAULT CURRENT_TIMESTAMP
);
