# Vivienne gallery assets

All gallery images are stored directly in this repository so deployments and local development receive them through Git.

- Free profile portrait: `artifacts/companion-app/public/companions/vivienne-sterling.webp` (derived from `Unknown 5.jpeg`)
- Paid original 1: `artifacts/api-server/private/companions/vivienne-sterling/portrait-01.webp` (from `Unknown 6.jpeg`)
- Paid original 2: `artifacts/api-server/private/companions/vivienne-sterling/portrait-02.webp` (from `Unknown.jpeg`)
- Paid original 3: `artifacts/api-server/private/companions/vivienne-sterling/portrait-03.webp` (from `Unknown 2.jpeg`)
- Paid original 4: `artifacts/api-server/private/companions/vivienne-sterling/portrait-04.webp` (from `Unknown 4.jpeg`)
- Blurred teaser images: `artifacts/companion-app/public/companions/vivienne-gallery-0{1..4}-preview.webp`

The private originals are not in the companion app's public static directory. The API streams them from the local repository path only after Telegram authentication and a current VIP or individual image entitlement check. Do not add the private directory to static file serving.

**Important repository visibility trade-off:** this repository is currently public. Anyone can access files in its Git history, including the paid originals, even though the running API endpoint enforces entitlements. This repository-based setup is suitable for development and testing, but it does not provide real confidentiality for paid images while the repository remains public. Before selling access in production, move the private originals to a private repository or private object storage, or make this repository private.
