# Handoff: Vivienne Companion + Paid Galleries

Repository: https://github.com/2f22vtd4kr-cloud/sugar-chat-template
Working PR: #28 — https://github.com/2f22vtd4kr-cloud/sugar-chat-template/pull/28
Working branch: feat/vivienne-companion-gallery
Base branch: main
Status at handoff: PR is open and unmerged. Do not merge until the acceptance criteria below pass.

## User intent and product requirements

- Add Vivienne Sterling, age 38, as a companion.
- Main portrait: `Unknown 5.jpeg` (free and visible to everyone).
- Private gallery originals: `Unknown 6.jpeg` (portrait-01), `Unknown.jpeg` (portrait-02), `Unknown 2.jpeg` (portrait-03), and `Unknown 4.jpeg` (portrait-04).
- Show a genuinely blurred teaser for every locked gallery image, with an individual unlock price of 49 Telegram Stars.
- A Monthly VIP purchase unlocks every companion's private gallery (the current PR copy says 175 Telegram Stars for 30 days; verify this against the actual plan/pricing source before shipping).
- User has explicitly said the repository may remain public during development and will be made private when the app is ready. Do not treat public visibility as a reason to block development asset commits. Before launch, re-check repository visibility and remove any source images from public Git history if required; simply changing visibility later does not erase previously public exposure.
- Preserve the existing app architecture and styling; do not build a separate replacement implementation.

## Current implementation recorded in PR #28

Changed files currently listed by GitHub:
- `artifacts/api-server/src/lib/companion-catalog.ts`
- `artifacts/api-server/src/routes/companions.ts`
- `artifacts/api-server/src/routes/plans.ts`
- `artifacts/companion-app/public/companions/vivienne-gallery-01.svg` through `vivienne-gallery-04.svg`
- `artifacts/companion-app/public/companions/vivienne-sterling.webp`
- `artifacts/companion-app/src/lib/artwork.ts`
- `artifacts/companion-app/src/lib/demo-data.ts`
- `artifacts/companion-app/src/pages/CompanionProfile.tsx`
- `artifacts/companion-app/src/pages/Companions.tsx`
- `artifacts/companion-app/src/pages/Plans.tsx`

The supplied image mapping was corrected by the user: `Unknown 5.jpeg` is the free main portrait; `Unknown 6.jpeg`, `Unknown.jpeg`, `Unknown 2.jpeg`, and `Unknown 4.jpeg` are the four paid gallery images in that order. The branch stores the four paid portraits only as AES-256-GCM encrypted files at `artifacts/api-server/private/companions/vivienne-sterling/portrait-01.webp.enc` through `portrait-04.webp.enc`. The free portrait remains public at `artifacts/companion-app/public/companions/vivienne-sterling.webp`. Four separate Gaussian-blurred teaser derivatives are served publicly at `artifacts/companion-app/public/companions/vivienne-gallery-01-preview.webp` through `04-preview.webp`. The paid images are WebP quality-75 encodings of the supplied JPEGs, preserving source dimensions (912×1216, 1024×1024, 912×1216, 912×1216). The API authenticates the Telegram user, checks individual-image or active VIP entitlement, then decrypts the original in memory using `GALLERY_ASSET_ENCRYPTION_KEY`; the key is never included in frontend code or the repository. Missing/invalid key fails closed with HTTP 503. Locked cards load only the blurred preview derivative, so hold-to-save/copy/download yields the blurred file, not the original.

The latest frontend audit also replaced the conflicting blanket matte CSS resets with scoped surface tokens (the companion card and caption plaque both compute to `rgb(28, 28, 30)`), removed invalid escaped Tailwind selectors that triggered CSS minifier warnings, made companion tag/search matching case-insensitive, and aligned the profile/lorebook/VIP/gallery plaques with the monochrome reference. Gallery image fetch failures now preserve the rest of the gallery and never show a purchase CTA for an already-entitled image; the Telegram invoice callback retries entitlement refresh after payment. Telegram `initData` is now attached only to same-origin `/api/` fetches, not third-party requests, and the Telegram user parser no longer double-decodes URLSearchParams values. The active-plan endpoint now returns the latest stacked subscription expiry.

The API and companion-app typechecks and the full monorepo build have passed locally. The companion list and private gallery were checked on desktop and mobile with mocked API responses. Browser checks confirmed matching card/plaque computed colours, working case-insensitive tag/search filtering, no page exceptions, and that Telegram init data is present on same-origin API requests but absent from a third-party request. Real Telegram payment/webhook and database-backed access tests remain separate acceptance items. No live Telegram payment, Replit secret, or production database migration was exercised in this local audit. The repository is public during development as authorised by the user. Current paid-image blobs are encrypted at rest and the PR branch was reset onto `main` with a clean snapshot so its current branch history no longer contains the prior plaintext paid-image commit. GitHub may retain previously public unreachable objects or cached views temporarily; treat the old public commit as potentially exposed and make the repository private before launch.

## Required work — complete all items

### 1. Verify and upload the exact supplied images
- Locate the five user attachments in the working environment / current conversation attachments. Do not substitute stock imagery or generated lookalikes.
- Confirm mapping: `Unknown 5.jpeg` = free main portrait; `Unknown 6.jpeg`, `Unknown.jpeg`, `Unknown 2.jpeg`, and `Unknown 4.jpeg` = the four paid album images in that order.
- Keep only the AES-256-GCM encrypted `.webp.enc` files in the repository. Do not add plaintext paid originals or the encryption key to Git. Configure `GALLERY_ASSET_ENCRYPTION_KEY` as a 64-character hexadecimal API runtime secret (32 bytes). The key used to encrypt the current files must be installed in the API runtime before entitled original delivery can work; missing key deliberately fails closed.
- Generate four separate, visibly and irreversibly blurred preview derivatives from those exact originals. Use a real Gaussian blur (not merely a CSS class that may fail to load); optionally add a dark veil. Ensure the preview images are still intriguing but do not expose identifiable details.
- Ensure the four preview cards each use their matching preview derivative and the correct original image identifier.
- Keep originals and previews named/mapped deterministically. Avoid SVG wrappers with embedded image payloads unless there is a compelling technical reason.
- Verify the actual rendered page in desktop and mobile view.
- Before launch, make the repository private and review GitHub cached/unreachable objects from the earlier public commit. The branch history was rewritten, but this cannot guarantee immediate purge of GitHub caches or copies already downloaded. For production, prefer private object storage plus authenticated delivery.

### 2. Implement individual Telegram Stars unlock
- Inspect existing Telegram Stars purchase/invoice and webhook/successful-payment patterns in this repository; reuse the established architecture.
- Create a per-image invoice for 49 Stars, with server-side validation of companion/image identifiers, amount, currency, payload, and Telegram payment status.
- Handle pre-checkout and successful-payment updates correctly and idempotently.
- Persist per-user, per-image entitlements durably in the database with migration/schema changes as needed.
- Never reveal original image URLs to an unauthorised client. The API must return originals only after checking the authenticated user's entitlement.
- Ensure payment retries, duplicate webhook updates, failed/cancelled payments, and race conditions are safe.
- UI must update only after the server confirms the entitlement; do not unlock based on a client-side flag or a displayed price.

### 3. Implement Monthly VIP gallery entitlement
- Verify actual VIP plan name, price, duration, renewal/expiry, and entitlement semantics against the canonical plan configuration and Telegram payment implementation.
- Confirm one active VIP entitlement unlocks all companion galleries, not just Vivienne's.
- Enforce VIP access server-side for every gallery/original delivery route.
- Test expiry, renewal, cancellation/refund handling if supported, and users without an active subscription.
- Keep the 175-Star/30-day statement only if the canonical plan configuration confirms it.

### 4. Complete companion tagging and discovery
- Verify tags are persisted/typed consistently and actually drive filtering/search in the companion listing.
- Ensure Vivienne's intended tags and persona/story metadata are present and render correctly.
- Confirm tag filtering works on mobile and desktop, including empty/no-match states.

### 5. Security, privacy, and content delivery
- Audit every route and static path for accidental unauthenticated access to original gallery assets.
- Ensure previews are safe to serve publicly; originals must be private/authenticated.
- Do not place original images in a public static directory for production.
- Add access-control tests for anonymous, authenticated-but-unpaid, individually entitled, and VIP users.
- Check logs/errors do not leak private image URLs or payment payload secrets.

### 6. Tests and validation
- Run repository-defined lint, typecheck, unit, API, build, and end-to-end suites for the relevant apps.
- Add tests for image mapping, blurred preview generation/paths, individual Stars purchase, idempotent successful-payment handling, entitlement persistence, VIP access, expiry, and unauthorized original delivery.
- Test the actual Telegram Mini App flow where test credentials/environment permit; document anything that cannot be tested locally.
- Inspect desktop and mobile screenshots for layout, cropping, blur strength, overlay labels, loading, and error states.
- Re-run all checks after the final code change. Report exact commit SHA and workflow conclusions; do not call the task complete based only on a successful partial check.

## Acceptance criteria before merge
- All five exact supplied images are verified and mapped correctly.
- Four actual blurred teaser assets render correctly; each carries a 49-Star unlock action.
- A successful 49-Star payment unlocks only the purchased image and persists across sessions/devices.
- An active VIP entitlement unlocks all companion galleries.
- Unpaid users cannot retrieve originals by guessing URLs or calling API endpoints.
- Tests and CI are green for the final PR head.
- Desktop and mobile visual checks pass.
- PR #28 is reviewed and only then merged to `main`.

## Handoff rules
- Continue on PR #28 / `feat/vivienne-companion-gallery` unless the branch is demonstrably stale or corrupted; do not silently start a parallel PR.
- Do not merge or close the PR without explicit user approval.
- Do not claim that original images are uploaded, previews are blurred, or payment is functional until each is verified in code and runtime.
- Keep progress factual: list commit SHA, files changed, tests actually run, and any blockers.
