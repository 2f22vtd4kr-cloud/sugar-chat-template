/**
 * Resolve local artwork through Vite's configured base path.
 * API avatar URLs can be stale or externally hosted; stable companion IDs
 * map to the curated portraits shipped with the app.
 */
const withBase = (path: string) => `${import.meta.env.BASE_URL.replace(/\/$/, "")}/${path.replace(/^\//, "")}`;

const companionPortraits = new Set([
  "alex-rivera", "elena-voss", "hana-sato", "isabella-rose", "lilith-vex",
  "mia-reyes", "nya-miko", "raven-noir", "rhea-kane", "sophie-laurent",
  "sylvana-nightwhisper", "victoria-hale",
]);

export function companionPortraitUrl(companionId: string, fallbackUrl?: string | null): string {
  if (companionPortraits.has(companionId)) return withBase(`companions/${companionId}.png`);
  if (fallbackUrl?.startsWith("/companions/")) return withBase(fallbackUrl);
  return fallbackUrl || withBase("companions/elena-voss.png");
}

const companionMoods = [
  { match: /artist|creative|dream|expressive|poet/i, col: 0, row: 1, label: "Dreaming up something" },
  { match: /mentor|strategic|disciplined|scholar|intellectual/i, col: 2, row: 0, label: "In a thoughtful mood" },
  { match: /nightlife|playful|bold|chaotic/i, col: 2, row: 1, label: "Ready for a little chaos" },
  { match: /mystic|occult|witch|dramatic/i, col: 1, row: 0, label: "Reading the signs" },
  { match: /warm|gentle|supportive|protective|steady/i, col: 0, row: 0, label: "Here to listen" },
  { match: /luxury|confident|elegant|executive|ambitious/i, col: 1, row: 1, label: "Feeling magnetic" },
  { match: /friendly|adaptable|bright|approachable/i, col: 2, row: 1, label: "Bringing good energy" },
];

export function companionMood(personality: string) {
  return companionMoods.find((mood) => mood.match.test(personality)) ?? {
    col: 0,
    row: 0,
    label: "In the mood to connect",
  };
}

const shopPngArtwork = new Set([
  "bondage_rope", "control_ball", "diamond_ring", "lace_lingerie",
  "rose_bouquet", "silk_pajamas", "vip_pass", "wine_bottle",
]);
const shopSvgArtwork = new Set([
  "plane_ticket", "piercing_set", "body_lotion", "cat_ears",
  "dildo", "anal_plug", "lubricant",
]);

export function shopArtworkUrl(itemId: string): string | null {
  if (shopPngArtwork.has(itemId)) return withBase(`shop/${itemId}.png`);
  if (shopSvgArtwork.has(itemId)) return withBase(`shop/${itemId}.svg`);
  return null;
}
