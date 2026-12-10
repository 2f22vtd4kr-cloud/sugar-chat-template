# Encrypted private companion assets

Vivienne's four paid gallery images are optimized WebP derivatives encrypted with AES-256-GCM at rest as `portrait-01.webp.enc` through `portrait-04.webp.enc`. The manifest maps source filenames and hashes to IDs and blurred teaser assets.

The free main portrait is `Unknown 5.jpeg` (`vivienne-sterling.webp`). Paid originals are `Unknown 6.jpeg`, `Unknown.jpeg`, `Unknown 2.jpeg`, and `Unknown 4.jpeg`, in that order.

The encryption key is supplied through `GALLERY_ASSET_ENCRYPTION_KEY` to the API runtime only. Never commit the key, place it in a frontend variable, or expose encrypted originals through static hosting. The authenticated gallery route reads encrypted files from this private sibling directory and returns WebP only after Telegram authentication and entitlement checks.
