-- One row per saved plan. link_code is the owner's private link (can edit).
CREATE TABLE IF NOT EXISTS plans (
    id          SERIAL PRIMARY KEY,
    link_code   TEXT NOT NULL UNIQUE,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- view_code is a second link that is safe to share (can only look).
ALTER TABLE plans ADD COLUMN IF NOT EXISTS view_code TEXT NOT NULL UNIQUE DEFAULT gen_random_uuid()::text;

-- One row each time the user saves an update, so we can show progress.
CREATE TABLE IF NOT EXISTS checkins (
    id          SERIAL PRIMARY KEY,
    plan_id     INTEGER NOT NULL REFERENCES plans(id) ON DELETE CASCADE,
    score       INTEGER NOT NULL CHECK (score BETWEEN 300 AND 900),
    extra_cost  BIGINT NOT NULL,
    details     JSONB NOT NULL,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS checkins_plan_id ON checkins (plan_id);
