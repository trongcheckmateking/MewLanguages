CREATE TABLE account_access (
  learner_id TEXT PRIMARY KEY REFERENCES learners(learner_id) ON DELETE CASCADE,
  provider TEXT CHECK(provider IN ('google','email','chatgpt')),
  email_hint TEXT,
  last_seen INTEGER,
  suspended INTEGER NOT NULL DEFAULT 0 CHECK(suspended IN (0,1)),
  revision INTEGER NOT NULL DEFAULT 0 CHECK(revision>=0),
  change_id TEXT UNIQUE
);
--> statement-breakpoint
CREATE TABLE access_events (
  learner_id TEXT NOT NULL REFERENCES learners(learner_id) ON DELETE CASCADE,
  revision INTEGER NOT NULL,
  actor TEXT NOT NULL,
  action TEXT NOT NULL CHECK(action IN ('suspend','resume')),
  reason TEXT NOT NULL CHECK(reason IN ('security','request','abuse','resolved')),
  created_at INTEGER NOT NULL DEFAULT (unixepoch()),
  PRIMARY KEY (learner_id,revision)
);
--> statement-breakpoint
CREATE INDEX learner_directory ON learners(created_at DESC,namespace);
--> statement-breakpoint
CREATE INDEX access_last_seen ON account_access(last_seen);
--> statement-breakpoint
CREATE INDEX access_suspended ON account_access(suspended,learner_id);
