ALTER TABLE web_password_accounts RENAME COLUMN email TO login;
ALTER TABLE web_password_accounts RENAME CONSTRAINT web_password_accounts_email_key TO web_password_accounts_login_key;

-- V26 was used in the pilot. Retain account IDs and replace the old addresses.
UPDATE web_password_accounts SET login = 'old-' || user_id;

ALTER TABLE web_password_accounts
    ALTER COLUMN login TYPE VARCHAR(24),
    ADD CONSTRAINT web_password_accounts_login_format CHECK (login ~ '^[a-z0-9][a-z0-9_.-]{2,23}$');
