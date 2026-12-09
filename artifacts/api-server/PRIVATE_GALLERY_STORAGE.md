# Private companion gallery storage

Paid gallery originals are stored in this repository only as AES-256-GCM encrypted files:

- `private/companions/vivienne-sterling/portrait-01.webp.enc` — `Unknown 6.jpeg`
- `private/companions/vivienne-sterling/portrait-02.webp.enc` — `Unknown.jpeg`
- `private/companions/vivienne-sterling/portrait-03.webp.enc` — `Unknown 2.jpeg`
- `private/companions/vivienne-sterling/portrait-04.webp.enc` — `Unknown 4.jpeg`

The free profile portrait (`Unknown 5.jpeg`) and four genuinely blurred teaser derivatives are public companion-app assets. A locked card references only its matching blurred WebP file; CSS is not used to disguise an original.

## API delivery

`GET /api/companions/:id/gallery/:imageId` requires validated Telegram Mini App init data and checks either an active Monthly VIP subscription or a non-revoked per-image entitlement before reading and decrypting the original. The API decrypts in memory and responds with `Cache-Control: private, no-store`. The private directory is not mounted as static content.

The encrypted file format is `12-byte nonce || 16-byte AES-GCM authentication tag || ciphertext`. The API runtime requires `GALLERY_ASSET_ENCRYPTION_KEY`, exactly 64 hexadecimal characters (32 bytes). Configure it in the hosting provider's secret manager (Replit Secrets for the current API artifact); never commit it, place it in frontend variables, or paste it into source files. Missing or malformed key deliberately fails closed with HTTP 503. Confirm the runtime key matches the key used to encrypt these four files before testing entitled delivery. If a key has ever been exposed, rotate it and re-encrypt all four assets together.

The API bundle runs from `artifacts/api-server/dist/index.mjs` and resolves the private directory as `artifacts/api-server/private/companions`. Verify that the deployment package includes this sibling directory alongside `dist`; a dist-only deployment will not contain the encrypted files.

## Repository visibility

The repository remains public during development at the user's direction. Current working-tree assets contain encrypted paid originals only, but public Git history and cached/unreachable GitHub objects cannot be treated as confidential. Before selling gallery access, make the repository private and preferably move paid originals to private object storage with authenticated delivery. Making the repository private later cannot revoke copies or caches made while it was public.
