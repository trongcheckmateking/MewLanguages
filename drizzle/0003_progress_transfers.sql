CREATE TABLE IF NOT EXISTS progress_transfers (
  learner_id TEXT PRIMARY KEY NOT NULL REFERENCES learners(learner_id) ON DELETE CASCADE,
  transfer_id TEXT NOT NULL UNIQUE,
  created_at INTEGER NOT NULL DEFAULT (unixepoch())
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS progress_snapshots (
  learner_id TEXT NOT NULL REFERENCES progress_transfers(learner_id) ON DELETE CASCADE,
  kind TEXT NOT NULL,
  after_revision INTEGER NOT NULL CHECK(after_revision > 0),
  previous_content TEXT NOT NULL CHECK(json_valid(previous_content)),
  PRIMARY KEY(learner_id, kind)
);
