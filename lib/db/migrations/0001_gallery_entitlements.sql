CREATE TABLE IF NOT EXISTS gallery_entitlements (
  id text PRIMARY KEY,
  user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  companion_id text NOT NULL,
  image_id text NOT NULL,
  stars_payment_id text NOT NULL UNIQUE,
  created_at timestamp NOT NULL DEFAULT now(),
  revoked_at timestamp
);

DROP INDEX IF EXISTS unique_user_gallery_image;
CREATE UNIQUE INDEX unique_user_gallery_image
  ON gallery_entitlements (user_id, companion_id, image_id)
  WHERE revoked_at IS NULL;
