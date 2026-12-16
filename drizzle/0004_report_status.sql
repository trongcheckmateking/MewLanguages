ALTER TABLE learner_reports ADD COLUMN status TEXT NOT NULL DEFAULT 'new' CHECK(status IN ('new','working','resolved'));
--> statement-breakpoint
ALTER TABLE learner_reports ADD COLUMN revision INTEGER NOT NULL DEFAULT 0;
--> statement-breakpoint
ALTER TABLE learner_reports ADD COLUMN changed_at INTEGER;
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS report_queue ON learner_reports(status, created_at);
