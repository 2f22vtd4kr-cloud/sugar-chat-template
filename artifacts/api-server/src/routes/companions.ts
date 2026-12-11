import { Router } from "express";
import path from "node:path";
import { readFile } from "node:fs/promises";
import { createDecipheriv } from "node:crypto";

import { db, companionsTable, subscriptionsTable, galleryEntitlementsTable } from "@workspace/db";
import { and, eq, gte, lte, isNull } from "drizzle-orm";
import { requireTelegramAuth } from "../middlewares/telegram-auth.js";
import { requireAdultTerms } from "../middlewares/adult-terms.js";
import { DEFAULT_COMPANIONS } from "../lib/companion-catalog.js";
import { bot } from "../bot/engine.js";
import { SUBSCRIPTION_PLANS } from "./plans.js";
import { GALLERY_COMPANION_ID, GALLERY_IMAGE_IDS, GALLERY_PRICE_STARS, canDeliverGalleryOriginal, isGalleryImageId, isMonthlyVipActive } from "../lib/gallery-contract.mjs";

const router = Router();
const companionOrder = new Map(DEFAULT_COMPANIONS.map((companion, index) => [companion.id, index]));
const galleryImages: Record<string, string[]> = {
  [GALLERY_COMPANION_ID]: [...GALLERY_IMAGE_IDS],
};

function sortCompanions<T extends { id: string }>(companions: T[]): T[] {
  return companions.sort((a, b) => (companionOrder.get(a.id) ?? Number.MAX_SAFE_INTEGER) - (companionOrder.get(b.id) ?? Number.MAX_SAFE_INTEGER));
}

async function hasVipGalleryEntitlement(userId: string): Promise<boolean> {
  const now = new Date();
  const subscription = await db.select({ status: subscriptionsTable.status, startsAt: subscriptionsTable.startsAt, expiresAt: subscriptionsTable.expiresAt })
    .from(subscriptionsTable)
    .where(and(
      eq(subscriptionsTable.userId, userId),
      eq(subscriptionsTable.planId, "monthly"),
      eq(subscriptionsTable.status, "active"),
      lte(subscriptionsTable.startsAt, now),
      gte(subscriptionsTable.expiresAt, now),
    )).limit(1).then((rows) => rows[0] ?? null);
  return isMonthlyVipActive(subscription, now);
}

async function hasImageEntitlement(userId: string, companionId: string, imageId: string): Promise<boolean> {
  const entitlement = await db.select({ id: galleryEntitlementsTable.id })
    .from(galleryEntitlementsTable)
    .where(and(
      eq(galleryEntitlementsTable.userId, userId),
      eq(galleryEntitlementsTable.companionId, companionId),
      eq(galleryEntitlementsTable.imageId, imageId),
      isNull(galleryEntitlementsTable.revokedAt),
    )).limit(1).then((rows) => rows[0] ?? null);
  return entitlement !== null;
}

async function serializeGallery(userId: string, companionId: string, imageIds: string[]) {
  const vip = await hasVipGalleryEntitlement(userId);
  const entitlements = await db.select({ imageId: galleryEntitlementsTable.imageId })
    .from(galleryEntitlementsTable)
    .where(and(
      eq(galleryEntitlementsTable.userId, userId),
      eq(galleryEntitlementsTable.companionId, companionId),
      isNull(galleryEntitlementsTable.revokedAt),
    ));
  const owned = new Set(entitlements.map((item) => item.imageId));
  return {
    vip,
    unlocked: vip || imageIds.every((id) => owned.has(id)),
    requiredPlan: "monthly",
    monthlyVipStars: SUBSCRIPTION_PLANS.monthly.stars,
    monthlyVipDays: SUBSCRIPTION_PLANS.monthly.daysValid,
    imageCount: imageIds.length,
    individualPriceStars: GALLERY_PRICE_STARS,
    images: imageIds.map((id, index) => {
      const unlocked = vip || owned.has(id);
      return {
        id,
        previewUrl: `/companions/vivienne-gallery-0${index + 1}-preview.webp`,
        priceStars: GALLERY_PRICE_STARS,
        unlocked,
        ...(unlocked ? { url: `/api/companions/${companionId}/gallery/${id}` } : {}),
      };
    }),
  };
}

function serializeCompanion(c: typeof companionsTable.$inferSelect) {
  const profile = DEFAULT_COMPANIONS.find((item) => item.id === c.id);
  return {
    id: c.id, name: c.name, avatarUrl: c.avatarUrl, personality: c.personality,
    greetingText: c.greetingText, creditCostText: c.creditCostText, creditCostImg: c.creditCostImg,
    tags: c.tags, age: profile?.age ?? null,
    openingScenario: profile?.openingScenario ?? c.greetingText, lore: profile?.lore ?? null,
  };
}

// GET /api/companions
router.get("/", requireTelegramAuth, requireAdultTerms, async (_req, res) => {
  const companions = sortCompanions(await db.select().from(companionsTable));
  res.json(companions.filter((companion) => companion.id === "vivienne-sterling").map(serializeCompanion));
});

// GET /api/companions/:id/gallery — previews are public; entitlement state is user-specific.
router.get("/:id/gallery", requireTelegramAuth, requireAdultTerms, async (req, res) => {
  const companionId = String(req.params.id ?? "");
  const imageIds = galleryImages[companionId];
  if (!imageIds) { res.status(404).json({ error: "Gallery not found" }); return; }
  res.json(await serializeGallery(req.dbUserId!, companionId, imageIds));
});

// POST /api/companions/:id/gallery/:imageId/invoice — create an individual 49-Star invoice.
router.post("/:id/gallery/:imageId/invoice", requireTelegramAuth, requireAdultTerms, async (req, res) => {
  const companionId = String(req.params.id ?? "");
  const imageId = String(req.params.imageId ?? "");
  if (companionId !== GALLERY_COMPANION_ID || !isGalleryImageId(imageId)) { res.status(404).json({ error: "Image not found" }); return; }

  const hasVip = await hasVipGalleryEntitlement(req.dbUserId!);
  const alreadyOwned = await hasImageEntitlement(req.dbUserId!, companionId, imageId);
  if (hasVip || alreadyOwned) { res.status(409).json({ error: "Image is already unlocked" }); return; }

  try {
    const invoiceLink = await bot.telegram.createInvoiceLink({
      title: "Private portrait",
      description: "Unlock this private companion portrait permanently.",
      payload: `gallery:v1:${companionId}:${imageId}`,
      currency: "XTR",
      prices: [{ label: "Private portrait", amount: GALLERY_PRICE_STARS }],
      provider_token: "",
    });
    res.json({ invoiceLink, stars: GALLERY_PRICE_STARS });
  } catch (err: any) {
    console.error("[Gallery] Invoice creation failed:", err?.message);
    res.status(500).json({ error: "Could not create a Stars invoice" });
  }
});

// GET /api/companions/:id/gallery/:imageId — authenticated original delivery.
router.get("/:id/gallery/:imageId", requireTelegramAuth, requireAdultTerms, async (req, res) => {
  const companionId = String(req.params.id ?? "");
  const imageId = String(req.params.imageId ?? "");
  if (!galleryImages[companionId]?.includes(imageId)) { res.status(404).json({ error: "Image not found" }); return; }

  const vip = await hasVipGalleryEntitlement(req.dbUserId!);
  const owned = vip || await hasImageEntitlement(req.dbUserId!, companionId, imageId);
  if (!owned) { res.status(403).json({ error: "Purchase this image or activate Monthly VIP to unlock it" }); return; }

  // Originals are encrypted in the repository. The decryption key must only exist
  // in the API runtime's secret environment and is never sent to the client.
  const encryptionKeyHex = process.env.GALLERY_ASSET_ENCRYPTION_KEY ?? "";
  if (!/^[a-f0-9]{64}$/i.test(encryptionKeyHex)) {
    console.error("[Gallery] GALLERY_ASSET_ENCRYPTION_KEY is missing or invalid");
    res.status(503).json({ error: "Private gallery is temporarily unavailable" });
    return;
  }

  try {
    const privateGalleryRoot = path.resolve(process.env.PRIVATE_GALLERY_ROOT ?? path.resolve(__dirname, "private/companions"));
    const imagePath = path.resolve(privateGalleryRoot, companionId, `${imageId}.webp.enc`);
    const payload = await readFile(imagePath);
    // AES-256-GCM payload layout: 12-byte nonce | 16-byte auth tag | ciphertext.
    if (payload.length <= 28) throw new Error("Encrypted gallery asset is malformed");
    const nonce = payload.subarray(0, 12);
    const authTag = payload.subarray(12, 28);
    const ciphertext = payload.subarray(28);
    const decipher = createDecipheriv("aes-256-gcm", Buffer.from(encryptionKeyHex, "hex"), nonce);
    decipher.setAuthTag(authTag);
    const image = Buffer.concat([decipher.update(ciphertext), decipher.final()]);

    res.setHeader("Cache-Control", "private, no-store, max-age=0");
    res.setHeader("Pragma", "no-cache");
    res.setHeader("Vary", "x-telegram-init-data");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Content-Disposition", `inline; filename="${imageId}.webp"`);
    res.type("image/webp").status(200).send(image);
  } catch (error) {
    console.error("[Gallery] Private image delivery failed:", error instanceof Error ? error.message : error);
    if (!res.headersSent) res.status(404).json({ error: "Gallery image unavailable" });
  }
});

// GET /api/companions/:id
router.get("/:id", requireTelegramAuth, requireAdultTerms, async (req, res) => {
  if (String(req.params.id ?? "") !== "vivienne-sterling") { res.status(404).json({ error: "Companion not found" }); return; }
  const companion = await db.select().from(companionsTable)
    .where(eq(companionsTable.id, String(req.params.id ?? ""))).limit(1).then((rows) => rows[0]);
  if (!companion) { res.status(404).json({ error: "Companion not found" }); return; }
  res.json(serializeCompanion(companion));
});

export default router;
