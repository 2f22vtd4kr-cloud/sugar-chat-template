# Sugar Chat — Privacy Notice

**Draft version:** 2026-12-11  
**Status:** Pre-launch draft; cannot be finalized until the operator and production infrastructure details are supplied and verified.

The in-app Privacy Notice is maintained in `artifacts/companion-app/src/pages/Legal.tsx` under the `privacy` document.

## Data flows confirmed in the current codebase
- Telegram authentication and bot messaging use Telegram identifiers/profile fields and the Telegram Bot API.
- User records include Telegram ID, username, first name, language, adult-confirmation state, account/usage information and timestamps.
- Conversation messages and companion replies are persisted in the database.
- Text requests are sent to the configured OpenAI-compatible inference endpoint. The source currently defaults to OpenRouter unless `LLM_BASE_URL` is set; the production deployment must be checked to confirm Groq is actually configured.
- Image prompts are sent to `image.pollinations.ai` by the current image queue.
- The codebase uses PostgreSQL via `DATABASE_URL`; the actual database host, backups, hosting provider and any queue/Redis provider must be confirmed from production configuration.
- Telegram Stars payment references, subscription and credit-ledger records are stored by the application; confirm the payment data flow and current Telegram terms.

## Browser storage observed in the current frontend
- `localStorage` stores onboarding completion, language preference and theme preference. The previous age-gate localStorage bypass has been removed.
- A small preference cookie stores sidebar open/closed state.
- `sessionStorage` stores the admin interface token for the admin session.
- Recheck the production build and all connected scripts for additional cookies, analytics, advertising pixels or third-party storage. Obtain consent for non-essential storage where required.

## Mandatory details to complete before public launch
1. Controller legal name, address, country, privacy email and DPO/representative details where applicable.
2. Purpose-by-purpose legal bases under GDPR/UK GDPR and any applicable special-category condition for sensitive conversation data.
3. Full processor/subprocessor register, including LLM provider, image provider, Telegram, hosting, database, queue, monitoring and payment services; include links to current DPAs and privacy terms.
4. Provider prompt retention, model-training settings, safety review/logging, subprocessors and data-location settings.
5. International-transfer map and safeguards (adequacy decision or applicable SCC/UK addendum, as relevant).
6. Retention periods for conversations, generated images, account records, payment records, logs and backups; implement deletion jobs and user-facing deletion/export workflows.
7. Data-subject request process, complaint route, security incident/breach process and contact details.
8. Cookie/local-storage inventory and consent mechanism for any non-essential analytics/advertising technologies.
9. Data-protection impact assessment screening, especially because the service involves adult conversations and potentially sensitive personal data.
10. Verify whether age assurance requires a third-party provider, what age result is retained, and whether raw ID/biometric data ever reaches Sugar Chat.

Do not claim that prompts are not logged or used for training unless the selected provider's current contractual terms and deployment settings prove it.
