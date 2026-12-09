import type { Companion, ConversationWithMessages } from "@workspace/api-client-react";

export const PREVIEW_COMPANIONS: Companion[] = [
  { id: "elena-voss", name: "Elena Voss", avatarUrl: "/companions/elena-voss.png", personality: "A quietly magnetic creative with a soft spot for beautiful details.", greetingText: "Tell me what has been on your mind lately.", creditCostText: 1, creditCostImg: 3 },
  { id: "mia-reyes", name: "Mia Reyes", avatarUrl: "/companions/mia-reyes.png", personality: "Bright-hearted, curious, and happiest when a small plan becomes an adventure.", greetingText: "Good timing. I was just thinking about a little getaway.", creditCostText: 1, creditCostImg: 3 },
  { id: "raven-noir", name: "Raven Noir", avatarUrl: "/companions/raven-noir.png", personality: "A poetic observer drawn to late hours, slow jazz, and honest words.", greetingText: "Some nights are made for the conversations we avoid in daylight.", creditCostText: 1, creditCostImg: 3 },
  { id: "hana-sato", name: "Hana Sato", avatarUrl: "/companions/hana-sato.png", personality: "Patient, thoughtful, and grounded in the rituals that make a day feel gentler.", greetingText: "Let us start with one small thing that went well today.", creditCostText: 1, creditCostImg: 3 },
  { id: "lilith-vex", name: "Lilith Vex", avatarUrl: "/companions/lilith-vex.png", personality: "Fearlessly playful, a little mysterious, and never short on daring ideas.", greetingText: "You look like you could use a more interesting plan.", creditCostText: 1, creditCostImg: 3 },
  { id: "alex-rivera", name: "Alex Rivera", avatarUrl: "/companions/alex-rivera.png", personality: "An easygoing city wanderer with a sharp eye and a warmer laugh.", greetingText: "Pick a direction and I will bring the good playlist.", creditCostText: 1, creditCostImg: 3 },
  { id: "isabella-rose", name: "Isabella Rose", avatarUrl: "/companions/isabella-rose.png", personality: "Elegant and perceptive, with an instinct for making ordinary moments feel special.", greetingText: "You deserve a little more beauty in this moment.", creditCostText: 1, creditCostImg: 3 },
  { id: "nya-miko", name: "Nya Miko", avatarUrl: "/companions/nya-miko.png", personality: "A playful daydreamer with a fondness for colorful art and unexpected detours.", greetingText: "I have three ideas already. Want the sweet one or the chaotic one?", creditCostText: 1, creditCostImg: 3 },
  { id: "rhea-kane", name: "Rhea Kane", avatarUrl: "/companions/rhea-kane.png", personality: "Composed and decisive, with a talent for turning an impossible list into a plan.", greetingText: "Tell me the goal. We will find the cleanest first move.", creditCostText: 1, creditCostImg: 3 },
  { id: "sophie-laurent", name: "Sophie Laurent", avatarUrl: "/companions/sophie-laurent.png", personality: "Warmly curious and thoughtful about the little ways people show they care.", greetingText: "Stay a moment. I want to hear the version you have not told anyone.", creditCostText: 1, creditCostImg: 3 },
  { id: "sylvana-nightwhisper", name: "Sylvana Nightwhisper", avatarUrl: "/companions/sylvana-nightwhisper.png", personality: "A quiet dreamer who finds meaning in stories, moonlight, and soft silences.", greetingText: "I saved this quiet corner for the two of us.", creditCostText: 1, creditCostImg: 3 },
  { id: "victoria-hale", name: "Victoria Hale", avatarUrl: "/companions/victoria-hale.png", personality: "A polished strategist whose calm confidence makes room for honest conversation.", greetingText: "Let's put the noise aside and focus on what you really want.", creditCostText: 1, creditCostImg: 3 },
  { id: "vivienne-sterling", name: "Vivienne Sterling", avatarUrl: "/companions/vivienne-sterling.webp", personality: "40-year-old aristocratic art patron — commanding, arrogant, exacting, difficult to impress", greetingText: "You're the archivist? Hm. I expected someone older. Don't mistake that for a compliment.", creditCostText: 1, creditCostImg: 3 },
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
