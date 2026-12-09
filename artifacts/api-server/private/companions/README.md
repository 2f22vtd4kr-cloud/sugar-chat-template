# Private companion gallery assets

Full-resolution gallery originals are stored as AES-256-GCM encrypted `.webp.enc` files.
The binary format is `12-byte nonce || 16-byte authentication tag || ciphertext`.

The API decrypts an original only after Telegram authentication and a current individual-image
or Monthly VIP entitlement check. The decryption key must be configured as the API runtime
secret `GALLERY_ASSET_ENCRYPTION_KEY` (exactly 64 hexadecimal characters / 32 bytes). It must
never be committed to Git, included in the frontend build, or exposed to the browser.

If the key is missing or invalid, original delivery fails closed with HTTP 503. Locked gallery
cards load only the separately generated blurred preview files from the companion app's public
assets. Copying or downloading one of those preview files yields only the blurred derivative.
