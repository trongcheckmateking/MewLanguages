-- One working version per question. The pointer can keep a verified edition
-- available while another revision of the same question is being prepared.
CREATE TABLE admin_questions (
    id TEXT PRIMARY KEY NOT NULL,
    track TEXT NOT NULL,
    level TEXT NOT NULL,
    version INTEGER NOT NULL CHECK (version > 0),
    status TEXT NOT NULL CHECK (status IN ('draft','review','published')),
    body TEXT NOT NULL CHECK (json_valid(body)),
    prompt_key TEXT NOT NULL,
    live_key TEXT,
    live_version INTEGER,
    change_id TEXT NOT NULL UNIQUE,
    updated_at INTEGER NOT NULL DEFAULT (unixepoch()),
    CHECK ((live_version IS NULL) = (live_key IS NULL)),
    CHECK (live_version IS NULL OR live_version BETWEEN 1 AND version),
    CHECK (status <> 'published' OR (live_version IS NOT NULL AND live_version = version)),
    UNIQUE(track,level,prompt_key),
    UNIQUE(track,level,live_key)
);
--> statement-breakpoint
CREATE INDEX admin_published_by_level ON admin_questions(track,level,id) WHERE live_version IS NOT NULL;
--> statement-breakpoint
CREATE INDEX admin_question_queue ON admin_questions(updated_at DESC,id);
--> statement-breakpoint
CREATE TABLE admin_question_versions (
    item_id TEXT NOT NULL REFERENCES admin_questions(id),
    version INTEGER NOT NULL,
    status TEXT NOT NULL CHECK (status IN ('draft','review','published')),
    action TEXT NOT NULL CHECK (action IN ('create','save','review','publish','unpublish')),
    actor_key TEXT NOT NULL,
    content TEXT NOT NULL CHECK (json_valid(content)),
    changed_at INTEGER NOT NULL,
    PRIMARY KEY (item_id,version)
);
