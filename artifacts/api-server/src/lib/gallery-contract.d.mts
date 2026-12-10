export const GALLERY_COMPANION_ID: string;
export const GALLERY_IMAGE_IDS: readonly string[];
export const GALLERY_PRICE_STARS: number;
export function isGalleryImageId(imageId: string): boolean;
export function isValidGalleryInvoice(payload: string, amount: number, currency: string): boolean;
export function canDeliverGalleryOriginal(input: { authenticated: boolean; hasVip: boolean; hasImageEntitlement: boolean }): boolean;
export function isMonthlyVipActive(subscription: { status: string; startsAt: Date | string; expiresAt: Date | string } | null | undefined, now?: Date): boolean;
export function galleryPaymentDecision(existingPaymentId: string | null | undefined, incomingPaymentId: string): "grant" | "already-processed" | "refund-duplicate";
