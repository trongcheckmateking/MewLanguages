CREATE TABLE IF NOT EXISTS ai_usage (
    day TEXT NOT NULL,
    owner TEXT NOT NULL,
    calls INTEGER NOT NULL,
    PRIMARY KEY(day,owner)
);
