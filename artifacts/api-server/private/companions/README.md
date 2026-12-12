# Encrypted private companion assets

Vivienne's and the second companion's paid gallery images are optimized WebP derivatives encrypted with AES-256-GCM at rest in their own companion directories. Each manifest maps source filenames and hashes to IDs and blurred teaser assets.

The free main portrait is `Unknown 5.jpeg` (`vivienne-sterling.webp`). Paid originals are `Unknown 6.jpeg`, `Unknown.jpeg`, `Unknown 2.jpeg`, and `Unknown 4.jpeg`, in that order.

The encryption key is supplied through `GALLERY_ASSET_ENCRYPTION_KEY` to the API runtime only. Never commit the key, place it in a frontend variable, or expose encrypted originals through static hosting. The authenticated gallery route reads encrypted files from this private sibling directory and returns WebP only after Telegram authentication and entitlement checks.


The second companion uses `companion-02/portrait-01.webp.enc` through `portrait-04.webp.enc`. The free portrait is the optimized derivative `companion-02.webp` from `Unknown 10.jpeg`; paid originals map, in order, from `Unknown 11.jpeg`, `Unknown 8.jpeg`, `Unknown 9.jpeg`, and `Unknown 12.jpeg`. Its dedicated key is `GALLERY_ASSET_ENCRYPTION_KEY_COMPANION_02`; configure this only in the API runtime. Do not rotate Vivienne's existing key.
