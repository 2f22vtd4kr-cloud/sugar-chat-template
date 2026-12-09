/**
 * Resolve local artwork through Vite's configured base path.
 * API avatar URLs can be stale or externally hosted; stable companion IDs
 * map to the curated portraits shipped with the app.
 */
const withBase = (path: string) => `${import.meta.env.BASE_URL.replace(/\/$/, "")}/${path.replace(/^\//, "")}`;

const companionPortraits = new Set([
  "alex-rivera", "elena-voss", "hana-sato", "isabella-rose", "lilith-vex",
  "mia-reyes", "nya-miko", "raven-noir", "rhea-kane", "sophie-laurent",
  "sylvana-nightwhisper", "victoria-hale", "vivienne-sterling",
]);

export function companionPortraitUrl(companionId: string, fallbackUrl?: string | null): string {
  if (companionId === "vivienne-sterling") return withBase("companions/vivienne-sterling.webp");
  if (companionPortraits.has(companionId)) return withBase(`companions/${companionId}.png`);
  if (fallbackUrl?.startsWith("/companions/")) return withBase(fallbackUrl);
  return fallbackUrl || withBase("companions/elena-voss.png");
}

const shopPngArtwork = new Set([
  "bondage_rope", "control_ball", "diamond_ring", "lace_lingerie",
  "rose_bouquet", "silk_pajamas", "vip_pass", "wine_bottle",
]);
const shopSvgArtwork = new Set([
  "plane_ticket", "piercing_set", "body_lotion", "cat_ears",
  "dildo", "anal_plug", "lubricant",
]);
const shopWebpArtwork = new Set([
  "rose_pulse_wand", "duo_arc_massager", "blush_hour_corset",
  "afterglow_stockings", "midnight_muse_bodysuit",
]);

const higgsfieldShopArtwork: Record<string, string> = {
  "blush_aura_massager": "https://d2ol7oe51mr4n9.cloudfront.net/user_3KR7X8qAv0heRECeV6M8HlJdS0M/8d607348-6491-4a98-8974-edbf598a2abe.jpg",
  "noir_curve_massager": "https://d2ol7oe51mr4n9.cloudfront.net/user_3KR7X8qAv0heRECeV6M8HlJdS0M/edf4c389-1216-4790-83cd-200aa551b842.jpg",
  "lavender_duo_trainer": "https://d2ol7oe51mr4n9.cloudfront.net/user_3KR7X8qAv0heRECeV6M8HlJdS0M/b7abf9ae-89a2-4375-b7fb-b1dd9a7450f5.jpg",
  "lavender_cascade_trainer": "https://d2ol7oe51mr4n9.cloudfront.net/user_3KR7X8qAv0heRECeV6M8HlJdS0M/793addda-051b-48a6-b49c-3a56c741ffd7.jpg",
  "crystal_touch_wand": "https://d2ol7oe51mr4n9.cloudfront.net/user_3KR7X8qAv0heRECeV6M8HlJdS0M/ffe86c45-579b-49e1-9795-9c23a694fb2c.jpg",
  "rose_arc_wearable": "https://d2ol7oe51mr4n9.cloudfront.net/user_3KR7X8qAv0heRECeV6M8HlJdS0M/b294942c-da2c-40bc-b133-674ea3b4fefa.jpg",
  "petal_curve_massager": "https://d2ol7oe51mr4n9.cloudfront.net/user_3KR7X8qAv0heRECeV6M8HlJdS0M/86b9cd50-c7c2-4cab-8f1a-7846ab88871d.jpg",
  "sculpted_glow_massager": "https://d2ol7oe51mr4n9.cloudfront.net/user_3KR7X8qAv0heRECeV6M8HlJdS0M/d557be24-438b-4738-b5d2-47d407157de1.jpg",
  "rose_lace_babydoll": "https://d2ol7oe51mr4n9.cloudfront.net/user_3KR7X8qAv0heRECeV6M8HlJdS0M/01b0ef76-93b8-4461-abc3-86339c9f6692.jpg",
  "blush_satin_chemise": "https://d2ol7oe51mr4n9.cloudfront.net/user_3KR7X8qAv0heRECeV6M8HlJdS0M/2e386e67-7f98-4cef-a7ee-d039d9681954.jpg"
};

export function shopArtworkUrl(itemId: string): string | null {
  if (higgsfieldShopArtwork[itemId]) return higgsfieldShopArtwork[itemId];
  if (shopPngArtwork.has(itemId)) return withBase(`shop/${itemId}.png`);
  if (shopWebpArtwork.has(itemId)) return withBase(`shop/${itemId}.webp`);
  if (shopSvgArtwork.has(itemId)) return withBase(`shop/${itemId}.svg`);
  return null;
}
