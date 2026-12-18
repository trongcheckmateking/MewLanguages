-- Optional manual grants. Billing providers and browser progress cannot write entitlements.
CREATE TABLE IF NOT EXISTS memberships (
 learner_id TEXT PRIMARY KEY REFERENCES learners(learner_id) ON DELETE CASCADE,
 revision INTEGER NOT NULL CHECK(revision>0),
 expires_at INTEGER NOT NULL CHECK(expires_at>=0),
 change_id TEXT NOT NULL UNIQUE
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS membership_events (
 learner_id TEXT NOT NULL REFERENCES learners(learner_id) ON DELETE CASCADE,
 revision INTEGER NOT NULL,
 actor TEXT NOT NULL,
 action TEXT NOT NULL CHECK(action IN ('grant','revoke')),
 expires_at INTEGER NOT NULL,
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 PRIMARY KEY(learner_id,revision)
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS membership_expiration ON memberships(expires_at);
