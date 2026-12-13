CREATE TABLE learners (
    learner_id TEXT PRIMARY KEY NOT NULL,
    namespace TEXT NOT NULL UNIQUE,
    created_at INTEGER NOT NULL DEFAULT (unixepoch())
);
--> statement-breakpoint
CREATE TABLE progress (
    learner_id TEXT NOT NULL REFERENCES learners(learner_id) ON DELETE CASCADE,
    kind TEXT NOT NULL,
    revision INTEGER NOT NULL CHECK (revision > 0),
    content TEXT NOT NULL CHECK (json_valid(content)),
    updated_at INTEGER NOT NULL DEFAULT (unixepoch()),
    PRIMARY KEY (learner_id, kind)
);
