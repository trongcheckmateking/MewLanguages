-- Run inside the rehearsal transaction on a NEW database. No access for browser roles.
CREATE SCHEMA mew_stage;
REVOKE ALL ON SCHEMA mew_stage FROM PUBLIC;
CREATE TABLE mew_stage.learners (
  learner_id text PRIMARY KEY,
  namespace uuid UNIQUE NOT NULL,
  created_at bigint NOT NULL
);
CREATE TABLE mew_stage.progress (
  learner_id text REFERENCES mew_stage.learners ON DELETE CASCADE,
  kind text NOT NULL,
  revision bigint NOT NULL CHECK (revision > 0),
  content jsonb NOT NULL,
  updated_at bigint NOT NULL,
  PRIMARY KEY (learner_id,kind)
);
CREATE INDEX progress_updated ON mew_stage.progress(updated_at);
CREATE TABLE mew_stage.exam_attempts (
  learner_id text REFERENCES mew_stage.learners ON DELETE CASCADE,
  attempt_id text NOT NULL,
  position integer NOT NULL CHECK (position >= 0),
  content jsonb NOT NULL,
  PRIMARY KEY (learner_id,attempt_id),
  UNIQUE (learner_id,position)
);
CREATE TABLE mew_stage.memberships (
  learner_id text PRIMARY KEY REFERENCES mew_stage.learners ON DELETE CASCADE,
  revision bigint NOT NULL CHECK (revision > 0),
  expires_at bigint NOT NULL CHECK (expires_at >= 0),
  change_id uuid UNIQUE NOT NULL
);
CREATE INDEX membership_expiry ON mew_stage.memberships(expires_at);
CREATE TABLE mew_stage.membership_events (
  learner_id text REFERENCES mew_stage.learners ON DELETE CASCADE,
  revision bigint NOT NULL CHECK (revision > 0),
  actor text NOT NULL,
  action text NOT NULL CHECK (action IN ('grant','revoke')),
  expires_at bigint NOT NULL,
  created_at bigint NOT NULL,
  PRIMARY KEY(learner_id,revision)
);
CREATE TABLE mew_stage.ai_usage (
  day date NOT NULL,
  owner text NOT NULL,
  calls integer NOT NULL CHECK (calls >= 0),
  PRIMARY KEY(day,owner)
);
-- Preserve secondary modules for reconciliation until their repositories are ported.
CREATE TABLE mew_stage.pending_modules (
  module text NOT NULL,
  payload jsonb NOT NULL CHECK (jsonb_typeof(payload)='object')
);
CREATE INDEX pending_module_name ON mew_stage.pending_modules(module);
