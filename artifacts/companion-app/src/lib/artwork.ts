/**
 * Resolve local artwork through Vite's configured base path.
 * API avatar URLs can be stale or externally hosted; stable companion IDs
 * map to the curated portraits shipped with the app.
 */
const withBase = (path: string) => `${import.meta.env.BASE_URL.replace(/\\/$/, "")}/${path.replace(/^\\//, "")}`;

export function companionPortraitUrl(companionId: string, fallbackUrl?: string | null): string {
  const knownPortraits = new Set([
    "alex-rivera", "elena-voss", "hana-sato", "isabella-rose", "lilith-vex",
    "mia-reyes", "nya-miko", "raven-noir", "rhea-kane", "sophie-laurent",
    "sylvana-nightwhisper", "victoria-hale",
  ]);
  if (knownPortraits.has(companionId)) return withBase(`companions/${companionId}.png`);
  if (fallbackUrl?.startsWith("/companions/")) return withBase(fallbackUrl);
  return fallbackUrl || withBase("companions/elena-voss.png");
}

const shopArtwork = new Set([
  "bondage_rope", "control_ball", "diamond_ring", "lace_lingerie",
  "rose_bouquet", "silk_pajamas", "vip_pass", "wine_bottle", "plane_ticket",\n  "piercing_set", "body_lotion", "cat_ears", "dildo", "anal_plug", "lubricant",
]);

export function shopArtworkUrl(itemId: string): string | null {
  return shopArtwork.has(itemId) ? withBase(`shop/${itemId}.${["plane_ticket", "piercing_set", "body_lotion", "cat_ears", "dildo", "anal_plug", "lubricant"].includes(itemId) ? "svg" : "png"}`) : null;
}
