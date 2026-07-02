CREATE TABLE IF NOT EXISTS vocabulary_book (
    id                INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id           INTEGER NOT NULL REFERENCES users(id),
    language_id       INTEGER NOT NULL REFERENCES languages(id),
    word              TEXT NOT NULL,
    translation       TEXT NOT NULL,
    part_of_speech    TEXT,
    example_sentence  TEXT,
    source_lesson_id  INTEGER REFERENCES lessons(id),
    review_count      INTEGER DEFAULT 0,
    mastered          INTEGER DEFAULT 0,
    created_at        DATETIME DEFAULT CURRENT_TIMESTAMP
);
