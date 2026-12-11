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
    intro: "These terms govern access to Sugar Chat, its fictional AI companions, conversations, generated media, virtual credits, subscriptions and related features.",
    sections: [
      { title: "1. Adults only", paragraphs: ["Sugar Chat is only for people aged 18 or older, or older where the local age of majority is higher. You must not use the service if you are under that age, and you must not help anyone bypass the age gate. We may restrict access or request additional age assurance where required by law."] },
      { title: "2. Fictional AI companions", paragraphs: ["Companions are fictional characters powered by artificial intelligence. They are not human beings, therapists, professionals or people who can meet or form a real-world relationship with you. Their messages, memories, images and opinions may be generated, incomplete, inconsistent or inaccurate.", "The service may support fictional, consensual adult conversations and roleplay between clearly adult participants. This does not permit sexual content involving minors or age-ambiguous characters, exploitation, trafficking, coercion or non-consensual intimate imagery."] },
      { title: "3. Acceptable use", paragraphs: ["You must follow the Acceptable Use Policy. Requests involving child sexual abuse material, sexualization of minors, grooming, exploitation, non-consensual intimate imagery or sexual deepfakes of real people are prohibited. Attempts to disguise or bypass safety checks are also prohibited."] },
      { title: "4. Credits and purchases", paragraphs: ["Virtual credits and items are for use within Sugar Chat and have no cash value unless applicable law requires otherwise. Prices, renewal periods and cancellation terms must be shown before a purchase. Mandatory consumer, cancellation and refund rights are not waived."] },
      { title: "5. Moderation and enforcement", paragraphs: ["We may use automated checks and human review of reports to enforce these terms, protect users and comply with law. We may block a request, remove content, restrict features or suspend access for underage use, serious or repeated violations, fraud or safety concerns."] },
      { title: "6. Operator and legal details", paragraphs: ["The service operator has not yet been appointed. The operator's verified legal name, address, legal contact, governing law and dispute process must be completed and reviewed before public launch. Until then, this is a pre-launch draft, not final legal terms."] },
    ],
  },
  privacy: {
    title: "Privacy Notice",
    updated: VERSION,
    intro: "This draft describes the information Sugar Chat is designed to process. The responsible operator, legal bases, full processor list, retention periods and international transfers must be verified before public launch.",
    sections: [
      { title: "1. Who is responsible", paragraphs: ["The data controller's full legal name, address and privacy contact have not yet been appointed. These details, and any legally required representative or data protection officer, must be published before launch."] },
      { title: "2. Information processed", bullets: ["Telegram account identifiers and profile details made available to the Mini App or bot.", "Account settings, language, adult-access confirmation, accepted terms version and timestamp.", "Conversation messages, prompts, companion selections, AI replies and timestamps.", "Image prompts and generated-media references when image features are used.", "Credits, virtual-item, subscription and payment-provider reference records.", "Technical, diagnostic, security and moderation information needed to operate and protect the service."] },
      { title: "3. Why it is processed", bullets: ["Authenticate accounts and provide the Mini App and bot.", "Deliver companion conversations, AI replies and image features.", "Manage age restrictions, terms acceptance, credits, purchases and subscriptions.", "Secure, troubleshoot and moderate the service, prevent abuse and comply with legal obligations.", "Respond to support, privacy and safety requests."] },
      { title: "4. Providers, storage and retention", paragraphs: ["Messages and prompts may be sent to the configured AI or media provider to generate a response. Hosting, database, analytics, Telegram and payment providers may also process information when enabled. The production provider list, storage locations, legal bases, retention schedule and transfer safeguards must be verified and named here before launch."] },
      { title: "5. Your rights and contact", paragraphs: ["Depending on your location, you may have rights to access, correct, delete, restrict or receive a copy of your information, and to object or complain to a regulator. A monitored privacy contact and a workable request process must be published before launch."] },
      { title: "6. Storage and account controls", paragraphs: ["Current app settings may be stored locally on your device. The production configuration must be checked for cookies, analytics, logs, backups and connected processors. Account deletion, export and retention workflows must be documented and operational before public release."] },
    ],
  },
  "acceptable-use": {
    title: "Acceptable Use Policy",
    updated: VERSION,
    intro: "Sugar Chat is an adults-only fictional companion service. These rules apply to messages, image prompts, generated content and attempts to bypass moderation.",
    sections: [
      { title: "1. Zero tolerance: minors and exploitation", bullets: ["No sexual content involving anyone under 18, including fictional, illustrated, animated or roleplayed characters.", "No sexualization of age-ambiguous, underage-presenting, childlike or school-age characters.", "No grooming, solicitation, trafficking, coercion, blackmail, sextortion or sexual exploitation.", "No child sexual abuse material or attempts to create, request, distribute or obtain it.", "No non-consensual intimate imagery, sexual deepfakes or sexualized images of real people without their explicit consent."] },
      { title: "2. Consensual adult fiction", paragraphs: ["Consensual fictional adult romance, erotic conversation and adult roleplay may be supported where lawful and permitted by the configured AI provider. All participants must be clearly adults and consenting. Provider policies may impose additional restrictions."] },
      { title: "3. Pre-send screening", paragraphs: ["Messages and image prompts are checked before they are sent to an AI provider. The first-line scanner looks for age/youth indicators in combination with sexual or exploitative language, plus high-confidence abuse terms. A direct statement that you are under 18 is also blocked because the service is adults-only.", "A single ordinary mention of a girl, boy, child, family member or age is not automatically prohibited; context matters. If a request is flagged, it is not forwarded, saved in chat history or charged against credits. You will see a notice asking you to rephrase it."] },
      { title: "4. Evasion and enforcement", paragraphs: ["Misspellings, spacing, symbols, code words or other attempts to evade moderation remain prohibited. Automated screening can make mistakes and cannot detect every harmful request. We may restrict access, investigate reports and take action where reasonably necessary to protect users and comply with law."] },
    ],
  },
  ai: {
    title: "AI Transparency Notice",
    updated: VERSION,
    intro: "Sugar Chat uses generative AI to power fictional companion conversations and, where enabled, generated images and tarot interpretations.",
    sections: [
      { title: "1. You are interacting with AI", paragraphs: ["Companion characters are fictional. Messages are generated by AI, not written by a human companion. AI may produce errors, invent details, change tone or fail to remember context accurately. Do not rely on it for medical, legal, financial or emergency decisions."] },
      { title: "2. How prompts are used", paragraphs: ["Your message or image prompt is processed by the service and may be sent to the configured AI or media provider to produce a response. The production provider, model, hosting location and retention terms must be disclosed here before launch."] },
      { title: "3. Safety limitations", paragraphs: ["The service applies age, consent and content restrictions, including pre-send screening for sexual content involving minors and age-ambiguous characters. These checks are a first-line safeguard, not a guarantee; provider-level safeguards and a reporting process are also required."] },
      { title: "4. Changes", paragraphs: ["The models and providers used may change. Material changes to processing or AI functionality will be reflected in this notice and communicated where required."] },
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
          {doc.sections.map((section) => (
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
