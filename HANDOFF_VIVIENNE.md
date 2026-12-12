# Current status update — 2026-12-12

The SUGAR catalogue now has a second, intentionally provisional entry (`companion-02`, displayed as “New Companion”) in addition to Vivienne Sterling. The user has not authored her name, age, personality, or lore yet; do not invent them. Her conversation and lore controls remain hidden until `profileReady` is enabled after the lore session.

- `Unknown 10.jpeg` is the free public portrait, optimized to `artifacts/companion-app/public/companions/companion-02.webp`.
- Paid gallery order follows the user's supplied order: `Unknown 11.jpeg`, `Unknown 8.jpeg`, `Unknown 9.jpeg`, `Unknown 12.jpeg`. Their public teasers are heavily blurred WebP derivatives; their paid originals are AES-256-GCM encrypted under `artifacts/api-server/private/companions/companion-02/`.
- The new gallery uses a separate API-only secret named `GALLERY_ASSET_ENCRYPTION_KEY_COMPANION_02`; it must be configured on the Replit API runtime and must not replace or rotate Vivienne's existing `GALLERY_ASSET_ENCRYPTION_KEY`. The key is not committed.
- Do not merge or claim paid-original delivery is ready until that secret is provisioned on the actual API runtime. The local build, API tests, asset integrity tests, and browser checks pass; Telegram Stars live fulfilment remains unverified.

The historical Vivienne-only handoff below is retained for her original lore and asset context; where it conflicts with this update about catalogue membership and current branch state, this update takes precedence.

---

# Current handoff — Vivienne Sterling + SUGAR redesign

Repository: https://github.com/2f22vtd4kr-cloud/sugar-chat-template
Merged foundation: PR #28 (already merged to `main`)
Current work branch: `feat/sugar-unified-monochrome-experience`
Base checkout at handoff: `c0636f0` (plus the working changes on this branch)

## Canonical companion and asset mapping

- Only companion: **Vivienne Sterling, age 40**.
- Free/main portrait: `Unknown 4.jpeg` → `artifacts/companion-app/public/companions/vivienne-sterling.webp`.
- Private gallery, in this exact order:
  1. `Unknown 6.jpeg` → `portrait-01.webp.enc` and `vivienne-gallery-01-preview.webp`.
  2. `Unknown.jpeg` → `portrait-02.webp.enc` and `vivienne-gallery-02-preview.webp`.
  3. `Unknown 2.jpeg` → `portrait-03.webp.enc` and `vivienne-gallery-03-preview.webp`.
  4. `Unknown 5.jpeg` → `portrait-04.webp.enc` and `vivienne-gallery-04-preview.webp`.
- The five source JPEGs were retrieved from the user's Library attachments and inspected. The current main portrait was corrected: the earlier build mistakenly used `Unknown 5.jpeg` as the main portrait.
- Four previews are separate WebP derivatives generated from the matching source originals using Gaussian blur plus a dark veil. The old unused SVG gallery wrappers were removed.
- Private originals are preserved byte-for-byte as AES-256-GCM encrypted `.jpeg.enc` files, with source SHA-256 hashes in `assets-manifest.json`. Optimized encrypted `.webp.enc` derivatives are also retained privately. The authenticated gallery route now serves the original JPEG bytes, not the lossy WebP derivatives.
- A sensitive Preview-only copy of `GALLERY_ASSET_ENCRYPTION_KEY` is stored on the Vercel project `sugar-chat-template`; it has not been added to Production. That project is a Vite frontend and the repository contains no API deployment configuration, so it is **not confirmed to be the API runtime**. The same key must be configured on the actual API host before original delivery can be tested. Never commit or expose the key.

## Product rules

- Individual image unlock: 49 Telegram Stars, permanent per-image entitlement.
- Monthly VIP: 175 Telegram Stars for 30 days, confirmed by `SUBSCRIPTION_PLANS.monthly`; one active Monthly VIP unlocks every companion gallery.
- Original delivery requires Telegram authentication and either an active Monthly VIP subscription or a non-revoked per-image entitlement. Locked clients receive only the blurred preview URL.
- Repository visibility may remain public during development as the user explicitly allowed. Encrypted originals are not served from public static paths. Before launch, review Git history and move originals to private object storage or a private repository; making the repository private does not erase copies already made.

## Current design requirements

- Monochrome UI fills: black canvas, matte graphite surfaces, light-grey primary controls.
- No gradient-filled panels, glossy outlines, decorative shadows, glows, or emoji UI icons.
- Yellow only for the SUGAR wordmark and a few deliberate active-state accents.
- Remove page-name headers that waste vertical space.
- Keep only Vivienne in discovery and chat.
- Keep only the latest ten-item pink-backed shop batch.
- One original modern tarot deck with ten custom front illustrations and one shared back; card selection moves the chosen card to centre, sends the rest away, hides navigation, and flips the selected card without mirrored text.
- The generated dithered banner is `vivienne-dither-banner.webp`.

## Current validation state — 2026-12-09

- PR #28 is **already merged** to `main`; its GitHub description contains stale image/age details, so use this handoff and the checked-in asset manifest as the corrected mapping. The original PR body should be corrected before final launch documentation is treated as authoritative.
- Working branch: `feat/sugar-unified-monochrome-experience`, based on `c0636f065d7648a8c03147f245af4189bd385214`. The redesign is committed locally on this feature branch but has **not been pushed**. Do not describe it as merged or CI-verified.
- Exact image verification: `Unknown 4.jpeg` was compared against the public WebP portrait; normalized 128×128 RGB RMSE was 0.96, confirming the portrait mapping. The source filename, SHA-256, byte count and public output dimensions are now recorded under `portrait` in `assets-manifest.json`.
- The four private originals match their source attachment SHA-256 hashes exactly. Their matching preview derivatives are separately generated Gaussian-blurred WebPs. A normalized edge-sharpness comparison measured preview/original ratios of 0.039–0.104, confirming substantial blur rather than a CSS-only effect.
- The only companion exposed by discovery, conversation and dashboard routes is Vivienne, age 40. The profile displays `Age` in the former chat-count stat position; tarot home and reading context also show age 40.
- The active shop API exposes only the ten current pink-backed items; legacy static product artwork is removed from the public shop directory. The classic Rider–Waite deck and its public assets are removed; the ten original SUGAR card fronts and shared back remain.
- Browser review was run against the real Vite frontend at 390×844 and 1440×1000 across home, profile, conversations, shop, inventory, credits, plans, settings, tarot and tarot library, with deterministic API fixtures. No page exceptions, horizontal overflow, CSS gradients, box shadows or backdrop blur were detected. The admin dashboard was also reviewed at 1440×1000 with fixture data; no page exceptions, overflow, gradients, shadows or non-neutral text colors were detected.
- Tarot selection was exercised in-browser: tapping a visible card edge selects it, the other cards leave, the navigation disappears, the selected card flips, and the reading copy appears. The front-side 180° transform counter-rotates the face so the lettering is not mirrored. Child artwork pointer events are disabled so they cannot steal taps from the card button.
- The upstream Unslop `SKILL.md`, `references/signs.md`, `references/tokens.md`, `references/effects.md` and `references/visuals.md` were read. The upstream snapshot script successfully captured the home, settings and Vivienne profile pages. Browser audits confirmed no gradient fills, glows, shadows, backdrop blur or emoji UI icons in the reviewed screens. The SUGAR wordmark is a flat yellow vector; yellow remains a sparse accent over graphite UI surfaces.
- Latest local checks: workspace typecheck passed; `PORT=3000 BASE_PATH=/ npx pnpm@9.15.4 run build` passed for the workspace; API tests passed 9/9; `git diff --check` passed. The Vite app and API production builds both completed. Vite emitted a non-fatal sourcemap warning for `src/components/ui/tooltip.tsx`.
- The repository defines no lint or E2E scripts. No CI run exists for the current uncommitted working tree.
- Live Telegram/database integration remains **unverified**: this sandbox has no `DATABASE_URL`, `TELEGRAM_BOT_TOKEN`, `GALLERY_ASSET_ENCRYPTION_KEY`, `PORT` or admin secret. Do not claim that a real Telegram Stars charge, webhook fulfilment, durable entitlement persistence or original-image delivery has been end-to-end tested. The contract tests and route review are not a substitute for a live transaction.
- API deployment host remains unidentified. The frontend Vercel project does not prove the API runtime has the gallery key, database, Redis or Telegram bot credentials. Configure the key only in the actual API host's secret manager; never in a `VITE_` variable. The encrypted originals are not mounted as public static files; only the main portrait, dithered banner and blurred teasers are public.
- Repository visibility may remain public during development at the user's direction. Before launch, make it private and move originals to private object storage with authenticated delivery. Assess old public Git history/cache exposure; changing visibility does not revoke prior copies.

**Merge gate:** the local visual and build checks pass, but the full acceptance gate is not yet met because live Telegram Stars/database integration and CI on a pushed final PR head are unavailable. Keep the current redesign unmerged until those are verified and the user explicitly approves the merge.
