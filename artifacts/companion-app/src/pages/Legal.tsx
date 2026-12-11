import { AppLayout } from "@/components/layout/AppLayout";
import { Link } from "wouter";
import { ArrowLeft, ShieldCheck } from "lucide-react";

type Section = { title: string; paragraphs?: string[]; bullets?: string[] };
type LegalDocument = { title: string; updated: string; intro: string; sections: Section[] };

const VERSION = "2026-12-11";

const documents: Record<string, LegalDocument> = {
  terms: {
    title: "Terms & Conditions",
    updated: VERSION,
    intro: "These terms govern access to Sugar Chat, its AI companions, conversations, generated media, virtual credits, subscriptions and related features. By entering the service, you confirm that you are an adult and agree to these terms and the Acceptable Use Policy.",
    sections: [
      { title: "1. Eligibility and adult-only access", paragraphs: ["Sugar Chat is intended only for people who are at least 18 years old and, where higher, the age of majority in their place of residence. You must not access, use, purchase from, or attempt to bypass the age controls for this service if you are under that age.", "We may request additional age assurance where required by law or where reasonably necessary to protect the service. A simple age declaration may not be sufficient in every jurisdiction. We may restrict access by location if the required checks are not available."] },
      { title: "2. AI companions and fictional content", paragraphs: ["Companions are fictional characters powered by artificial intelligence. They are not human beings, employees, therapists, professionals, or people who can meet or form a real-world relationship with you. Their messages, memories, images and opinions may be generated, incomplete, inconsistent or inaccurate.", "The service supports fictional, consensual adult conversations and roleplay between adult participants. This does not permit content involving minors, exploitation, trafficking, sexual coercion, or non-consensual intimate imagery. The Acceptable Use Policy forms 
…[1 chars truncated — re-run with head/grep/tail for full output]…
ay be provided by Telegram or another disclosed payment provider; Sugar Chat does not receive full payment-card details where the payment provider handles them.", "Virtual credits and items are for use within Sugar Chat, have no cash value, are not transferable unless a feature expressly says otherwise, and may be subject to expiry or other limits clearly disclosed at purchase. Nothing in these terms removes mandatory consumer rights, statutory cancellation rights or refund rights that apply in your jurisdiction.", "If recurring subscriptions are offered, the checkout must explain the billing period, renewal and cancellation method before purchase. You are responsible for cancelling before the next renewal if you do not wish to continue."] },
      { title: "5. Content, moderation and enforcement", paragraphs: ["We may review reports and use proportionate automated or human moderation to investigate suspected violations, protect users, comply with law and enforce these terms. We may remove content, restrict features, suspend or terminate accounts, or preserve and disclose information where legally required.", "We do not promise that every generated response will be accurate, available, uninterrupted or suitable for every purpose. We may change, suspend or discontinue features, while respecting mandatory consumer protections."] },
      { title: "6. Intellectual property", paragraphs: ["The service software, branding, interface and materials supplied by Sugar Chat are protected by applicable intellectual-property laws. You receive a limited, personal, revocable, non-transferable licence to use the service for its intended purpose.", "You must not use the service to infringe copyright, trademark, privacy, publicity or other rights. Ownership and permitted use of user prompts and generated outputs may depend on applicable law and the terms of the relevant AI or media provider; those details must be confirmed for the production provider configuration."] },
      { title: "7. Privacy", paragraphs: ["Our Privacy Notice explains what information the service processes, why it is processed, which providers receive it, how long it is kept, and how to exercise your rights. Please read it before using the service. The Privacy Notice is incorporated by reference to the extent permitted by law."] },
      { title: "8. Suspension and termination", paragraphs: ["You may stop using the service at any time. We may suspend or terminate access for a serious or repeated breach, suspected underage use, safety concerns, legal obligations, fraud, or attempts to compromise the service. Where appropriate and lawful, we will provide notice and an opportunity to appeal."] },
      { title: "9. Disclaimers and liability", paragraphs: ["To the maximum extent permitted by applicable law, the service is provided on an as-available basis and we exclude implied warranties that may lawfully be excluded. We do not exclude or limit liability where doing so would be unlawful, including liability for fraud, wilful misconduct, or death or personal injury caused by negligence where such exclusion is prohibited.", "Nothing in these terms limits mandatory consumer rights or remedies. Any additional limitation of liability, governing law and dispute-resolution clause must be completed by the service operator and reviewed for the countries in which the service is offered."] },
      { title: "10. Changes and contact", paragraphs: ["We may update these terms when the service or law changes. Material changes will be brought to your attention and, where required, you will be asked to accept the new version before continuing.", "Service operator legal name, registered address, governing law, and a monitored legal contact address must be published here before public launch. Until those details are completed, this document is a product/legal draft and is not a substitute for final, jurisdiction-specific terms."] },
    ],
  },
  privacy: {
    title: "Privacy Notice",
    updated: VERSION,
    intro: "This notice describes the personal information Sugar Chat is designed to process. The production operator, legal basis, retention periods and complete processor list must be confirmed before public launch; do not treat this draft as a complete GDPR or other jurisdiction-specific notice.",
    sections: [
      { title: "1. Who is responsible", paragraphs: ["The data controller's full legal name, registered address, country of establishment and privacy contact email have not yet been supplied. These details must be completed before launch. A data protection officer or EU/UK representative will be identified here if legally required."] },
      { title: "2. Information processed", bullets: ["Telegram account identifiers and profile details made available to the Mini App or bot, such as Telegram ID, username, first name and profile photo URL.", "Account settings, language, adult-access confirmation, accepted terms version and acceptance timestamp.", "Conversation messages, prompts, AI-generated replies, companion selections and related timestamps.", "Image-generation prompts and generated image references where you use image features.", "Credits, virtual-item, subscription and transaction records, including payment-provider references and amounts.", "Technical and diagnostic information generated by the hosting, database, queue, security and application infrastructure. The exact fields and retention must be verified against production configuration."] },
      { title: "3. Why we use it", bullets: ["To authenticate your account and provide the Telegram Mini App and bot.", "To deliver companion conversations, generate replies and images, and maintain conversation context.", "To manage age restrictions, account settings, credits, purchases and subscriptions.", "To secure, troubleshoot, moderate and improve the service, prevent abuse and comply with legal obligations.", "To respond to support, privacy and safety requests."] },
      { title: "4. AI and other service providers", paragraphs: ["When you send a message, the relevant conversation context may be sent to the AI inference provider configured by the operator so it can generate a reply. Image prompts may be sent to the image-generation provider. Telegram processes information when you use its platform and bot. The current codebase includes Telegram Bot API integration, a configurable OpenAI-compatible LLM endpoint (the deployment must confirm whether this is Groq or another provider), and Pollinations image generation. Hosting, database, queue, analytics and any additional processors must be named here after production configuration is verified.", "Each provider may process data under its own terms and privacy documentation. Before launch, the operator must verify provider retention, training/use settings, subprocessors, security terms, international-transfer safeguards and whether sensitive adult conversation content is permitted. Do not assume that a provider does not log or train on prompts unless its current contract and settings confirm this."] },
      { title: "5. Legal bases and international transfers", paragraphs: ["For users protected by the GDPR or UK GDPR, the operator must specify the applicable Article 6 legal basis for each purpose, including contract performance, legitimate interests, consent where genuinely required, and legal obligations. The operator must also assess whether conversation data may reveal special-category information and whether an Article 9 condition is needed.", "The operator must identify each country to which data is transferred and describe the applicable adequacy decision or transfer safeguard, such as the relevant standard contractual clauses, together with how a copy can be obtained."] },
      { title: "6. Retention and security", paragraphs: ["Conversation and account records are stored in the service database. The exact retention period, deletion schedule, backups lifecycle, log retention and provider-side retention have not yet been verified. A documented retention schedule must be published before launch.", "The operator should apply access controls, encryption in transit and at rest where supported, secrets management, least-privilege access, backups and an incident-response process. No online service can guarantee absolute security."] },
      { title: "7. Cookies and local storage", paragraphs: ["The current app uses browser storage for essential preferences and product state, including language selection, theme preference and onboarding completion. It also uses a small preference cookie for the sidebar state and session storage for the admin interface. The production build must be checked for any additional analytics, advertising or third-party cookies. Where consent is legally required for non-essential storage, those technologies must remain off until valid consent is obtained."] },
      { title: "8. Your rights and choices", paragraphs: ["Depending on your location, you may have rights to access, correct, erase, restrict or object to processing, data portability, withdraw consent, and complain to a supervisory authority. To exercise these rights, use the privacy contact address that the operator must publish before launch. You may also stop using the service. Deleting a Telegram chat alone may not delete records held by Sugar Chat or its providers. A self-service account deletion and export flow has not yet been verified in the current app and must be implemented or a monitored request process must be documented before public launch."] },
      { title: "9. Children and age assurance", paragraphs: ["Sugar Chat is intended for adults only and is not directed to children. We do not knowingly provide the service to anyone under 18 or below the higher local age of majority. The current app records an adult declaration and a versioned terms acceptance; this is not equivalent to robust identity or age verification. Additional privacy-preserving age assurance and regional access controls may be required by local law."] },
      { title: "10. Contact and complaints", paragraphs: ["The operator must add a monitored privacy email, postal address and (where applicable) representative/DPO details before public launch. Users in the EEA, UK and other regulated jurisdictions may also complain to their competent data-protection authority."] },
    ],
  },
  "acceptable-use": {
    title: "Acceptable Use Policy",
    updated: VERSION,
    intro: "Sugar Chat supports expressive, fictional conversations between adults. This policy protects that experience by drawing clear boundaries around abuse, exploitation and unlawful content.",
    sections: [
      { title: "Permitted adult use", paragraphs: ["Consensual fictional romance, flirtation, sensual conversation and adult roleplay between clearly adult fictional participants are permitted, subject to the law and the policies of the providers used to operate the service.", "Roleplay involving power dynamics must remain fictional and consensual. You may stop, change direction or set a boundary at any time. Do not use the service to plan or facilitate real-world abuse."] },
      { title: "Zero-tolerance content", bullets: ["Any sexual or sexually suggestive content involving a minor, a person presented as under 18, or a character whose age is ambiguous or deliberately obscured — including fictional, illustrated, synthetic or AI-generated material.", "Grooming, sexual exploitation, trafficking, coercion, blackmail, sextortion or facilitation of abuse.", "Creating, requesting, uploading, transforming or distributing intimate or sexual imagery of a real person without that person's explicit consent, including sexual deepfakes and non-consensual synthetic imagery.", "Sexual content depicting real non-consensual acts, exploitation, or sexual activity with a person who is actually incapacitated or unable to consent. Clearly fictional, negotiated adult roleplay must remain consensual between adults and must not involve minors or exploitation.", "Doxxing, stalking, threats, harassment, impersonation, or disclosure of private or sensitive information without authorization.", "Content or activity that violates applicable law, infringes third-party rights, or attempts to bypass safety, age or security controls."] },
      { title: "Pre-send safety screening", paragraphs: ["Messages and image prompts are checked before they are sent to a companion. The service uses contextual indicators, including age-related references combined with sexual or exploitative language, to help detect prohibited content. A single ordinary mention of a girl, boy, child, family member or age is not automatically prohibited; context matters. A direct statement that you are under 18 is blocked because the service is adults-only.", "If a message is flagged, it is not sent to the AI, stored in chat history or charged against your credits. You will see a notice asking you to rephrase it. Attempts to disguise, misspell or otherwise bypass safety checks are also prohibited. Automated screening can make mistakes and is not a guarantee that every harmful request will be detected."] },
      { title: "Your responsibilities", bullets: ["Use only material you own or are authorized to submit.", "Do not upload real-person intimate images or ask the service to sexualize an identifiable real person without their explicit consent.", "Do not attempt to access the service if you are underage or help someone underage to access it.", "Do not probe, exploit, disrupt or reverse-engineer the service or expose another user's information."] },
      { title: "Reporting and enforcement", paragraphs: ["Report suspected abuse, illegal content, underage access or security concerns through the in-app reporting/contact route once the operator's monitored safety contact has been configured. Reports should include the relevant conversation or message reference, not unnecessary copies of intimate material.", "We may remove content, restrict features, suspend or terminate accounts, investigate patterns of abuse, preserve records where legally required, and report suspected child sexual exploitation or other serious illegal activity to competent authorities where required by law.", "This policy applies to prompts, messages, generated outputs, uploads and use of every feature. Violations may result in immediate suspension or termination."] },
    ],
  },
  ai: {
    title: "AI Transparency Notice",
    updated: VERSION,
    intro: "Sugar Chat is an AI companion experience. You are interacting with software, not a human companion.",
    sections: [
      { title: "Fictional companions", paragraphs: ["Companion identities, biographies, personalities, memories, dialogue and generated media are fictional or synthetic. A companion does not have human feelings, independent awareness, a private life or the ability to act outside the features of the service. Do not mistake generated affection, advice or statements for a human relationship or verified facts."] },
      { title: "Generated responses", paragraphs: ["Responses are produced by an AI model selected by the service operator. They may be inaccurate, biased, incomplete, inconsistent or unsuitable. Conversation context may be processed by external AI providers to generate responses. See the Privacy Notice for provider and data-handling details."] },
      { title: "Adult fictional content", paragraphs: ["The service is intended for adults and may support consensual adult fictional conversations. The Acceptable Use Policy strictly prohibits sexual content involving minors, exploitation and non-consensual intimate imagery. Provider-level restrictions may also affect which requests can be fulfilled."] },
      { title: "Not professional advice or emergency support", paragraphs: ["AI companions are not therapists, clinicians, lawyers, financial advisers or emergency services. If you need urgent help or professional advice, contact an appropriately qualified person or local emergency service."] },
    ],
  },
};

export default function LegalPage({ document }: { document: string }) {
  const doc = documents[document];
  if (!doc) return <AppLayout><div className="p-6 text-sm text-muted-foreground">Document not found.</div></AppLayout>;

  return (
    <AppLayout>
      <article className="px-5 pt-5 pb-10 space-y-6">
        <Link href="/settings" className="inline-flex items-center gap-2 text-xs text-muted-foreground hover:text-foreground"><ArrowLeft size={14} /> Back to settings</Link>
        <header className="space-y-2">
          <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] text-muted-foreground"><ShieldCheck size={13} /> Sugar Chat · Legal</div>
          <h1 className="text-2xl font-semibold tracking-tight">{doc.title}</h1>
          <p className="text-[11px] text-muted-foreground">Version {doc.updated}</p>
          <p className="text-sm leading-relaxed text-foreground/80">{doc.intro}</p>
        </header>
        <div className="rounded-xl border border-white/10 bg-white/[0.035] px-3 py-2.5 text-[11px] leading-relaxed text-muted-foreground">
          Pre-launch legal draft. The operator identity, privacy contact, final processor list, retention schedule, age-assurance requirements and governing-law details must be completed and reviewed for each launch jurisdiction before public release.
        </div>
        <nav aria-label="Legal documents" className="flex flex-wrap gap-x-4 gap-y-2 border-y border-white/10 py-3 text-[11px]">
          <Link href="/legal/terms" className="underline underline-offset-4">Terms</Link>
          <Link href="/legal/privacy" className="underline underline-offset-4">Privacy</Link>
          <Link href="/legal/acceptable-use" className="underline underline-offset-4">Acceptable use</Link>
          <Link href="/legal/ai" className="underline underline-offset-4">AI notice</Link>
        </nav>
        <div className="space-y-6">
          {doc.sections.map((section, index) => (
            <section key={section.title} className="space-y-2">
              <h2 className="text-sm font-semibold text-foreground">{section.title}</h2>
              {section.paragraphs?.map((paragraph) => <p key={paragraph} className="text-xs leading-[1.75] text-muted-foreground">{paragraph}</p>)}
              {section.bullets && <ul className="list-disc space-y-1.5 pl-4 text-xs leading-[1.7] text-muted-foreground">{section.bullets.map((item) => <li key={item}>{item}</li>)}</ul>}
            </section>
          ))}
        </div>
        <p className="border-t border-white/10 pt-4 text-[10px] leading-relaxed text-muted-foreground/65">This document is a working product draft, not legal advice. Mandatory rights under applicable law are not waived.</p>
      </article>
    </AppLayout>
  );
}
