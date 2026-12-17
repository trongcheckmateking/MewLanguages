CREATE TABLE study_clubs (
  club TEXT PRIMARY KEY NOT NULL,
  owner TEXT NOT NULL REFERENCES learners(learner_id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  track TEXT NOT NULL CHECK(track IN ('toeic','aptis','hsk','jlpt','chess')),
  capacity INTEGER NOT NULL CHECK(capacity IN (2,8)),
  goal INTEGER NOT NULL CHECK(goal BETWEEN 1 AND 7),
  invitation TEXT UNIQUE,
  valid_until INTEGER NOT NULL DEFAULT 0
);
--> statement-breakpoint
CREATE INDEX clubs_by_owner ON study_clubs(owner);
--> statement-breakpoint
CREATE TABLE study_club_members (
  club TEXT NOT NULL REFERENCES study_clubs(club) ON DELETE CASCADE,
  learner TEXT NOT NULL REFERENCES learners(learner_id) ON DELETE CASCADE,
  member TEXT NOT NULL UNIQUE,
  nick TEXT NOT NULL,
  nick_key TEXT NOT NULL,
  joined INTEGER NOT NULL DEFAULT (unixepoch()),
  PRIMARY KEY(club,learner),
  UNIQUE(club,nick_key),
  UNIQUE(club,member)
);
--> statement-breakpoint
CREATE INDEX memberships_by_learner ON study_club_members(learner,joined);
--> statement-breakpoint
CREATE TABLE study_club_cheers (
  club TEXT NOT NULL,
  sender TEXT NOT NULL,
  recipient TEXT NOT NULL,
  day TEXT NOT NULL,
  PRIMARY KEY(club,sender,recipient),
  FOREIGN KEY(club,sender) REFERENCES study_club_members(club,member) ON DELETE CASCADE,
  FOREIGN KEY(club,recipient) REFERENCES study_club_members(club,member) ON DELETE CASCADE,
  CHECK(sender<>recipient)
);
--> statement-breakpoint
CREATE INDEX cheers_for_member ON study_club_cheers(club,recipient,day);
--> statement-breakpoint
CREATE TABLE study_club_limits (
  learner TEXT PRIMARY KEY NOT NULL REFERENCES learners(learner_id) ON DELETE CASCADE,
  bucket INTEGER NOT NULL,
  hits INTEGER NOT NULL
);
