ALTER TABLE users ALTER COLUMN telegram_user_id DROP NOT NULL;

CREATE TABLE web_password_accounts (
    user_id BIGINT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    email VARCHAR(254) NOT NULL UNIQUE,
    salt BYTEA NOT NULL CHECK (octet_length(salt) = 16),
    password_hash BYTEA NOT NULL CHECK (octet_length(password_hash) = 32),
    iterations INTEGER NOT NULL CHECK (iterations >= 600000)
);
