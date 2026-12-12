# Private companion gallery storage

The four Vivienne paid-gallery images are optimized WebP derivatives of the supplied JPEGs and are encrypted with AES-256-GCM. The encrypted originals are outside the companion app's public static directory:

```text
artifacts/api-server/private/companions/vivienne-sterling/
  portrait-01.webp.enc
  portrait-02.webp.enc
  portrait-03.webp.enc
  portrait-04.webp.enc
  assets-manifest.json
```

The manifest records the main portrait source (`Unknown 5.jpeg`, SHA-256 and byte length) as well as each gallery source filename, source SHA-256, encrypted filename, byte lengths, content type, and matching public preview URL.

| Image ID | Supplied original | Public teaser |
| --- | --- | --- |
| `portrait-01` | `Unknown 6.jpeg` | `/companions/vivienne-gallery-01-preview.webp` |
| `portrait-02` | `Unknown.jpeg` | `/companions/vivienne-gallery-02-preview.webp` |
| `portrait-03` | `Unknown 2.jpeg` | `/companions/vivienne-gallery-03-preview.webp` |
| `portrait-04` | `Unknown 4.jpeg` | `/companions/vivienne-gallery-04-preview.webp` |

The main public profile portrait is the optimized `vivienne-sterling.webp`, derived from `Unknown 5.jpeg`. It is not one of the four private gallery originals.

## Encryption and runtime

- `GALLERY_ASSET_ENCRYPTION_KEY` is a 64-character hexadecimal AES-256 key. It must exist only in the API runtime's secret environment; never commit it or expose it to the frontend.
- Encrypted files use the byte layout `12-byte nonce | 16-byte authentication tag | ciphertext`.
- `artifacts/api-server/build.mjs` copies `private/` into `dist/private` beside the bundled API. The API reads `PRIVATE_GALLERY_ROOT` when configured, otherwise `dist/private/companions`.
- The `sugar-chat-template` Vercel frontend project environment listing returned no variables during this pass. No API runtime key could be verified from that project. Configure `GALLERY_ASSET_ENCRYPTION_KEY` on the actual API host before testing original delivery; the API host and its environment were not accessible from this sandbox.
- If the key is missing, malformed, or decryption fails, original delivery fails closed with HTTP 503.

## Delivery controls

- Public clients receive only the four pre-generated Gaussian-blurred WebP teaser derivatives.
- `GET /api/companions/:companionId/gallery/:imageId` requires Telegram authentication and checks either the individual image entitlement or an active Monthly VIP entitlement before reading/decrypting the original.
- The route decrypts in memory and streams the optimized WebP with `Content-Type: image/webp` and private/no-store caching.
- The API server does not mount its `dist/private` directory as static content. The only public image assets are the main profile portrait, supplied 8:3 profile wall artwork, and blurred teaser derivatives.
- The Vercel frontend Preview project must never receive the key through a `VITE_`-prefixed variable.

Before launch, move the originals to private object storage with authenticated delivery, set the key in the actual API runtime, make the repository private, and assess any exposure that occurred while it was public. Changing repository visibility does not erase previously public Git history or copies.


## Second companion gallery

The second companion is provisionally identified as `companion-02` until the user authors her name and lore. `Unknown 10.jpeg` is the free public profile portrait, optimized as `artifacts/companion-app/public/companions/companion-02.webp`. Four paid originals are encrypted in `artifacts/api-server/private/companions/companion-02/`:

| Image ID | Supplied original | Public teaser |
| --- | --- | --- |
| `portrait-01` | `Unknown 11.jpeg` | `/companions/companion-02-gallery-01-preview.webp` |
| `portrait-02` | `Unknown 8.jpeg` | `/companions/companion-02-gallery-02-preview.webp` |
| `portrait-03` | `Unknown 9.jpeg` | `/companions/companion-02-gallery-03-preview.webp` |
| `portrait-04` | `Unknown 12.jpeg` | `/companions/companion-02-gallery-04-preview.webp` |

The four paid originals use a dedicated AES-256-GCM key named `GALLERY_ASSET_ENCRYPTION_KEY_COMPANION_02`. It is intentionally separate from `GALLERY_ASSET_ENCRYPTION_KEY`, so adding this gallery does not rotate Vivienne's key. Configure the new key in the API runtime's secret manager before enabling paid original delivery. Never put it in Vite/Vercel frontend variables or the repository. The free portrait and blurred teasers are the only new public image derivatives. The raw source JPEGs are removed from the current repository tree; existing public Git history may still contain them.
