CREATE TABLE study_rooms (
  token TEXT PRIMARY KEY NOT NULL,
  host TEXT NOT NULL REFERENCES learners(learner_id) ON DELETE CASCADE,
  guest TEXT REFERENCES learners(learner_id) ON DELETE CASCADE,
  track TEXT NOT NULL,
  revision INTEGER NOT NULL DEFAULT 0,
  state TEXT NOT NULL,
  expires INTEGER NOT NULL,
  finish_key TEXT,
  CHECK (host <> guest)
);
--> statement-breakpoint
CREATE INDEX rooms_expiry ON study_rooms(expires);
--> statement-breakpoint
CREATE INDEX rooms_host ON study_rooms(host, expires);
--> statement-breakpoint
CREATE INDEX rooms_guest ON study_rooms(guest, expires);
--> statement-breakpoint
CREATE TABLE chess_results (
  result_id TEXT PRIMARY KEY NOT NULL,
  white_id TEXT NOT NULL REFERENCES learners(learner_id) ON DELETE CASCADE,
  black_id TEXT NOT NULL REFERENCES learners(learner_id) ON DELETE CASCADE,
  delta INTEGER NOT NULL,
  finished_at INTEGER NOT NULL DEFAULT (unixepoch())
);
--> statement-breakpoint
CREATE INDEX chess_white ON chess_results(white_id);
--> statement-breakpoint
CREATE INDEX chess_black ON chess_results(black_id);
