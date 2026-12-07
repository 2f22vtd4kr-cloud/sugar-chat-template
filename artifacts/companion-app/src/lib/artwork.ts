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

export function shopArtworkUrl(itemId: string): string | null {
  if (shopPngArtwork.has(itemId)) return withBase(`shop/${itemId}.png`);
  if (shopWebpArtwork.has(itemId)) return withBase(`shop/${itemId}.webp`);
  if (shopSvgArtwork.has(itemId)) return withBase(`shop/${itemId}.svg`);
  return null;
}
