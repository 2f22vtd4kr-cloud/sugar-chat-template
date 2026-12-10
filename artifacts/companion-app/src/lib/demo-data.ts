import type { Companion, ConversationWithMessages } from "@workspace/api-client-react";

export const PREVIEW_COMPANIONS: Array<Companion & { tags?: string; age?: number }> = [
  { id: "vivienne-sterling", name: "Vivienne Sterling", avatarUrl: "/companions/vivienne-sterling.webp", personality: "A 40-year-old art patron with exacting standards, dry wit and a long memory.", greetingText: "You're the archivist? Hm. I expected someone older. Don't mistake that for a compliment.", creditCostText: 1, creditCostImg: 3, tags: "mature,art,aristocratic,romantic,high-standards,thoughtful,dominant", age: 40 },
];

export function companionsForPreview(data: unknown): Companion[] {
  if (Array.isArray(data)) return data as Companion[];
  return import.meta.env.DEV ? PREVIEW_COMPANIONS : [];
}

export function conversationForPreview(companionId: string): ConversationWithMessages | null {
  if (!import.meta.env.DEV) return null;
  const companion = PREVIEW_COMPANIONS.find((item) => item.id === companionId);
  if (!companion) return null;
  return { id: `preview-${companionId}`, companionId, affinity: 24, companion, messages: [] };
}
