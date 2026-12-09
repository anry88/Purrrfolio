-- Delivery is independent of webhook lifetimes; retries resume the failed step.
CREATE TABLE pack_delivery_jobs (
    update_id BIGINT PRIMARY KEY REFERENCES pack_opening_receipts(update_id),
    chat_id BIGINT NOT NULL,
    next_step INTEGER NOT NULL DEFAULT 0 CHECK (next_step >= 0),
    next_attempt_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    status TEXT NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'COMPLETE', 'FAILED')),
    last_error_kind TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    completed_at TIMESTAMPTZ
);
CREATE INDEX idx_pack_delivery_jobs_due ON pack_delivery_jobs(next_attempt_at) WHERE status = 'PENDING';

CREATE TABLE telegram_chat_delivery_state (
    chat_id BIGINT PRIMARY KEY,
    next_send_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
