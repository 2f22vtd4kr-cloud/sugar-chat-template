/** Stable, local artwork for active companions and the ten-item boutique. */
const withBase = (path: string) => `${import.meta.env.BASE_URL.replace(/\/$/, "")}/${path.replace(/^\//, "")}`;

export function companionPortraitUrl(_companionId: string, fallbackUrl?: string | null): string {
  const fallback = fallbackUrl?.trim();
  return withBase(fallback || "companions/vivienne-sterling.webp");
}

const activeShopArtwork = new Set([
  "blush_aura_massager",
  "noir_curve_massager",
  "lavender_duo_trainer",
  "lavender_cascade_trainer",
  "crystal_touch_wand",
  "rose_arc_wearable",
  "petal_curve_massager",
  "sculpted_glow_massager",
  "rose_lace_babydoll",
  "blush_satin_chemise",
]);

export function shopArtworkUrl(itemId: string): string | null {
  return activeShopArtwork.has(itemId) ? withBase(`shop/${itemId}.webp`) : null;
}
