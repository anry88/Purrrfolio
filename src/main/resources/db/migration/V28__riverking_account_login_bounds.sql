ALTER TABLE web_password_accounts DROP CONSTRAINT web_password_accounts_login_format;

ALTER TABLE web_password_accounts
    ALTER COLUMN login TYPE VARCHAR(32),
    ADD CONSTRAINT web_password_accounts_login_format CHECK (login ~ '^[a-z0-9._-]{3,32}$');
