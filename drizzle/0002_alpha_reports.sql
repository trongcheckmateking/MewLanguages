CREATE TABLE IF NOT EXISTS learner_reports (
    learner_id TEXT NOT NULL REFERENCES learners(learner_id) ON DELETE CASCADE,
    ticket TEXT NOT NULL,
    category TEXT NOT NULL CHECK(category IN ('bug', 'lesson', 'idea')),
    content TEXT NOT NULL CHECK(length(content) BETWEEN 5 AND 1000),
    elapsed_ms INTEGER CHECK(elapsed_ms BETWEEN 0 AND 600000),
    created_at INTEGER NOT NULL DEFAULT (unixepoch()),
    PRIMARY KEY(learner_id,ticket)
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS report_history ON learner_reports(learner_id,created_at);
