# Encrypted private companion assets

This directory contains the four byte-preserved JPEG originals for Vivienne's private gallery. Each source file is encrypted with AES-256-GCM and stored as `<image-id>.jpeg.enc`; `assets-manifest.json` maps source names, SHA-256 hashes, image IDs, and public teaser paths.

The encryption key is supplied through `GALLERY_ASSET_ENCRYPTION_KEY` to the API runtime only. Never commit the key, place it in a frontend variable, or expose encrypted originals through static hosting. The authenticated gallery route reads the encrypted JPEG files from this private sibling directory at runtime; the API build does not publish or mount it as static content.

The public companion app contains only the separately generated blurred teaser WebPs. Full-resolution originals are returned byte-for-byte as JPEG only after server-side Telegram authentication and entitlement checks. The encrypted WebP copies are retained as optimized private derivatives but are not the canonical originals.
