-- Stable, client-generated identifiers for Mini App game operations.
--
-- Telegram update_id is a bot-only receipt key and must never be reused by the
-- web client. Each Mini App mutation carries its own operation_id; the unique
-- (user_id, operation_id) pair makes retries return the stored result instead of
-- repeating a debit, draw, craft or escrow move.
CREATE TABLE miniapp_operations (
    id            BIGSERIAL PRIMARY KEY,
    user_id       BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    operation_id  TEXT NOT NULL,
    kind          TEXT NOT NULL,
    result        JSONB NOT NULL,
    created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT miniapp_operations_operation_unique UNIQUE (user_id, operation_id)
);

CREATE INDEX idx_miniapp_operations_user_created
    ON miniapp_operations(user_id, created_at DESC);
