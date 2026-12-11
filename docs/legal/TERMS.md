# Sugar Chat — Terms & Conditions

**Draft version:** 2026-12-11  
**Status:** Pre-launch draft; requires review by qualified counsel in every target market.

The in-app Terms & Conditions are maintained in `artifacts/companion-app/src/pages/Legal.tsx` under the `terms` document. This file tracks the legal launch requirements.

## Mandatory operator details to complete
- Full legal name of the service operator and legal form.
- Registered/business address and country of establishment.
- Monitored legal/support contact email and any required representative.
- Governing law, venue and consumer dispute-resolution information, without removing mandatory consumer rights.
- Exact product scope: web app, Telegram Mini App, bot, image generation, adult content, paid credits and subscriptions.
- Final payment, cancellation, refund, virtual-credit expiry and subscription renewal rules.
- Intellectual-property licence and user/generated-content rights, verified against every AI/media provider's terms.

## Adult-content boundaries
- Service is 18+ (or higher local age of majority).
- Consensual adult fictional conversation/roleplay is supported where lawful and permitted by model/media providers.
- Prohibit all sexual content involving minors or age-ambiguous characters, grooming, exploitation, trafficking, coercion, and non-consensual intimate imagery/deepfakes.
- Add a reporting and appeal process with a monitored contact route.

## Launch controls
- Versioned server-side acceptance is implemented in this branch; do not rely on localStorage for legal acceptance.
- Age declaration alone is not a substitute for robust age assurance where local law requires it.
- Define content moderation, illegal-content escalation, evidence preservation, appeals and account termination procedures.
- Confirm the policies of Groq (or whichever inference provider is actually configured), image generation provider, Telegram, hosting, database and queue providers.
