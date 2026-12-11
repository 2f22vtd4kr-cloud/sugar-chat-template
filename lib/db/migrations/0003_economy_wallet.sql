ALTER TABLE users
  ADD COLUMN IF NOT EXISTS daily_credits integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS last_daily_credit_date text;

ALTER TABLE users ALTER COLUMN credits SET DEFAULT 15;

ALTER TABLE conversations
  ADD COLUMN IF NOT EXISTS last_shop_suggestion_at timestamp;
