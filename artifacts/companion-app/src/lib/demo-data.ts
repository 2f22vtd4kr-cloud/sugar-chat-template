import type { Companion, ConversationWithMessages } from "@workspace/api-client-react";

export const PREVIEW_COMPANIONS: Array<Companion & { tags?: string; age?: number }> = [
  { id: "vivienne-sterling", name: "Vivienne Sterling", avatarUrl: "/companions/vivienne-sterling.webp", personality: "A 40-year-old art patron with exacting standards, dry wit and a long memory.", greetingText: "You're the archivist? Hm. I expected someone older. Don't mistake that for a compliment.", creditCostText: 1, creditCostImg: 3, tags: "mature,art,aristocratic,romantic,high-standards,thoughtful,dominant", age: 40 },
  { id: "companion-02", name: "New Companion", avatarUrl: "/companions/companion-02.webp", personality: "Her introduction is being prepared.", greetingText: "Her story is coming soon.", creditCostText: 1, creditCostImg: 3, tags: "" },
];

function canUsePreviewData(): boolean {
  if (import.meta.env.DEV) return true;
  if (typeof window === "undefined") return false;
  const host = window.location.hostname.toLowerCase();
  return (host.includes("-git-") && host.endsWith(".vercel.app")) || /^deploy-preview-\d+--.+\.netlify\.app$/.test(host);
}

export function companionsForPreview(data: unknown): Companion[] {
  if (Array.isArray(data)) return data as Companion[];
  return canUsePreviewData() ? PREVIEW_COMPANIONS : [];
}

export function conversationForPreview(companionId: string): ConversationWithMessages | null {
  if (!canUsePreviewData()) return null;
  const companion = PREVIEW_COMPANIONS.find((item) => item.id === companionId);
  if (!companion) return null;
  const conversationId = `preview-${companionId}`;
  return {
    id: conversationId,
    companionId,
    affinity: 24,
    companion,
    messages: [{
      id: `preview-greeting-${companionId}`,
      conversationId,
      sender: "companion",
      type: "text",
      content: companion.greetingText,
      createdAt: new Date().toISOString(),
    }],
  };
}
