export const GALLERY_COMPANION_ID = "vivienne-sterling";
export const GALLERY_IMAGE_IDS = Object.freeze(["portrait-01", "portrait-02", "portrait-03", "portrait-04"]);
export const GALLERY_PRICE_STARS = 49;

export function isGalleryImageId(imageId) {
  return GALLERY_IMAGE_IDS.includes(imageId);
}

export function isValidGalleryInvoice(payload, amount, currency) {
  const parts = typeof payload === "string" ? payload.split(":") : [];
  return parts.length === 4
    && parts[0] === "gallery"
    && parts[1] === "v1"
    && parts[2] === GALLERY_COMPANION_ID
    && isGalleryImageId(parts[3])
    && amount === GALLERY_PRICE_STARS
    && currency === "XTR";
}

export function canDeliverGalleryOriginal({ authenticated, hasVip, hasImageEntitlement }) {
  return authenticated === true && (hasVip === true || hasImageEntitlement === true);
}

export function isMonthlyVipActive(subscription, now = new Date()) {
  if (!subscription || subscription.status !== "active") return false;
  const startsAt = new Date(subscription.startsAt).getTime();
  const expiresAt = new Date(subscription.expiresAt).getTime();
  const current = new Date(now).getTime();
  return Number.isFinite(startsAt) && Number.isFinite(expiresAt) && startsAt <= current && expiresAt >= current;
}

export function galleryPaymentDecision(existingPaymentId, incomingPaymentId) {
  if (!existingPaymentId) return "grant";
  return existingPaymentId === incomingPaymentId ? "already-processed" : "refund-duplicate";
}
