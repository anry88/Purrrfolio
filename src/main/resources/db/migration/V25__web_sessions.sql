-- Browser client sessions.
--
-- The cookie carries only an opaque random token. This table stores its SHA-256, so
-- a database leak does not yield usable cookies. The CSRF token lives only in the
-- browser: the server keeps its hash and re-derives the token from the cookie token
-- on /session reads. Idle and absolute expiry are enforced in SQL lookups.
CREATE TABLE web_sessions (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id             BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token_hash          TEXT NOT NULL,
    csrf_hash           TEXT NOT NULL,
    user_agent_hash     TEXT NOT NULL,
    first_name          TEXT NOT NULL,
    username            TEXT,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    last_seen_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    idle_expires_at     TIMESTAMPTZ NOT NULL,
    absolute_expires_at TIMESTAMPTZ NOT NULL,
    revoked_at          TIMESTAMPTZ,
    CONSTRAINT web_sessions_token_unique UNIQUE (token_hash)
);

CREATE INDEX idx_web_sessions_user_active
    ON web_sessions(user_id) WHERE revoked_at IS NULL;
