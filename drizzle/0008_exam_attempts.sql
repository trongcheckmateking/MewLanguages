CREATE TABLE IF NOT EXISTS exam_attempts (
  learner_id TEXT NOT NULL REFERENCES learners(learner_id) ON DELETE CASCADE,
  attempt_id TEXT NOT NULL,
  position INTEGER NOT NULL CHECK(position >= 0),
  content TEXT NOT NULL CHECK(json_valid(content)),
  PRIMARY KEY(learner_id, attempt_id)
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS exam_attempts_order ON exam_attempts(learner_id, position);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS exam_attempt_snapshots (
  learner_id TEXT NOT NULL REFERENCES progress_transfers(learner_id) ON DELETE CASCADE,
  attempt_id TEXT NOT NULL,
  position INTEGER NOT NULL CHECK(position >= 0),
  content TEXT NOT NULL CHECK(json_valid(content)),
  PRIMARY KEY(learner_id, attempt_id)
);
