# Sugar Chat legal launch checklist

This is a product implementation checklist, not a legal-compliance certificate. The in-app documents are drafts until the following are completed.

## Required business details
- [ ] Operator's full legal name, company/legal form, registered address and country.
- [ ] Support and privacy email addresses that are monitored.
- [ ] Governing law, venue, complaint/ADR details and mandatory consumer-rights language.
- [ ] Target launch countries and any geographic exclusions.

## Privacy and data governance
- [ ] Verify production LLM endpoint and provider. Current source defaults to OpenRouter unless `LLM_BASE_URL` is configured; user intends to use Groq.
- [ ] Verify current LLM provider's prompt logging, retention, training and subprocessor terms.
- [ ] Confirm Pollinations image-generation terms, data retention and prompt processing; replace it if adult content is not permitted by its current terms.
- [ ] Identify production host, database, Redis/queue, monitoring, backups and payment processors.
- [ ] Publish processor list, legal bases, transfer safeguards, retention schedule and deletion/export process.
- [ ] Complete GDPR/UK GDPR DPIA screening; assess sensitive data and Article 9 conditions where applicable.
- [ ] Add deletion/export controls and test deletion across primary data, backups and providers.

## Age assurance and content safety
- [ ] Current age gate is self-declaration only. It is not robust age verification.
- [ ] Obtain jurisdiction-specific assessment for each launch market. In the UK, Ofcom says in-scope services publishing pornography must use highly effective age assurance before access; a simple 18+ button alone is not sufficient.
- [ ] Assess EU Digital Services Act duties if the service is an in-scope intermediary/hosting service; add the required notice-and-action, statement-of-reasons and complaint mechanisms where applicable.
- [ ] Add an in-app report route and monitored safety contact; document escalation for suspected child sexual exploitation and non-consensual intimate imagery.
- [ ] Verify that Groq and every fallback/provider permits the actual intended adult-content use. Do not assume a system prompt overrides provider restrictions.
- [ ] Decide how user-generated prompts/images are moderated and how false positives can be appealed.

## AI transparency and launch readiness
- [ ] Inform users before the first interaction that companions are AI-generated and fictional; implemented in onboarding and AI notice page.
- [ ] Review EU AI Act Article 50 applicability, including chatbot disclosure and machine-readable marking of generated content where applicable. Article 50 applies from 2 August 2026.
- [ ] Review all legal documents with qualified counsel in the operator's country and each intended market.
- [ ] Do not publish until all placeholders/unknowns above are resolved and the legal draft banner can be removed with approval.
