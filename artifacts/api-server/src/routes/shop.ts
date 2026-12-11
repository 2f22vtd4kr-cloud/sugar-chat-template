import { Router } from "express";
import { requireTelegramAuth } from "../middlewares/telegram-auth.js";
import { requireAdultTerms } from "../middlewares/adult-terms.js";
import {
  db,
  usersTable,
  ledgerEntriesTable,
  shopInventoryTable,
  conversationsTable,
  abandonedCheckoutsTable,
  flashSalesTable,
  messagesTable,
} from "@workspace/db";
import { eq, desc, and, gte, sum } from "drizzle-orm";
import { sql } from "drizzle-orm";
import { randomUUID } from "crypto";
import { cancelWhaleJob } from "../queues/whale-recovery-queue.js";
import { ensureDailyCredits } from "../lib/economy.js";
import { bot } from "../bot/engine.js";

const router = Router();
router.use(requireTelegramAuth, requireAdultTerms);
const ACTIVE_SHOP_ITEM_IDS = new Set(["blush_aura_massager", "noir_curve_massager", "lavender_duo_trainer", "lavender_cascade_trainer", "crystal_touch_wand", "rose_arc_wearable", "petal_curve_massager", "sculpted_glow_massager", "rose_lace_babydoll", "blush_satin_chemise"]);
const isActiveShopItem = (id: string) => ACTIVE_SHOP_ITEM_IDS.has(id);

export interface ShopItem {
  id: string;
  name: string;
  emoji: string;
  description: string;
  creditsCost: number;
  starsCost?: number;
  category: "romantic" | "spicy" | "kinky" | "luxury" | "playful";
  affinityGain: number;
}

export const SHOP_ITEMS: ShopItem[] = [
  { id: "rose_bouquet",   name: "Rose Bouquet",    emoji: "🌹", description: "A lush arrangement of crimson roses — nothing says devotion like fresh-cut beauty.",                          creditsCost: 12,  affinityGain: 3,  category: "romantic" },
  { id: "wine_bottle",    name: "Wine Bottle",      emoji: "🍷", description: "A bottle of velvety red wine, perfect for an intimate evening together.",                                    creditsCost: 15,  affinityGain: 3,  category: "romantic" },
  { id: "plane_ticket",   name: "Plane Ticket",     emoji: "✈️", description: "A surprise getaway for two. Where shall we escape to together?", creditsCost: 25, affinityGain: 5, category: "romantic" },
  { id: "rose_pulse_wand", name: "Rose Pulse Wand", emoji: "🌸", description: "A sculpted blush-pink massager with a soft-touch finish and intuitive controls — a polished addition to a private self-care ritual.", creditsCost: 180, starsCost: 180, affinityGain: 12, category: "kinky" },
  { id: "duo_arc_massager", name: "Duo Arc Massager", emoji: "💗", description: "A sleek dual-ended design in muted rose, finished with a smooth matte surface and a refined metallic accent.", creditsCost: 220, starsCost: 220, affinityGain: 14, category: "kinky" },
  { id: "blush_hour_corset", name: "Blush Hour Corset", emoji: "🎀", description: "A sheer blush corset with structured cups, delicate seams and a softly sculpted silhouette — romantic tailoring with a modern finish.", creditsCost: 240, starsCost: 240, affinityGain: 15, category: "spicy" },
  { id: "afterglow_stockings", name: "Afterglow Lace Stockings", emoji: "🩰", description: "Translucent rose-taupe stockings topped with intricate floral lace and satin bows — an elegant finishing touch.", creditsCost: 120, starsCost: 120, affinityGain: 8, category: "spicy" },
  { id: "midnight_muse_bodysuit", name: "Midnight Muse Bodysuit", emoji: "🌹", description: "A delicate lace-and-mesh bodysuit with floral detailing, refined straps and a graceful, sculpted fit.", creditsCost: 260, starsCost: 260, affinityGain: 16, category: "spicy" },
  { id: "blush_aura_massager", name: "Blush Aura Air-Pulse", emoji: "🌸", description: "A blush-pink air-pulse stimulator with a soft-touch body, sculpted contours and a refined rose-gold detail.", creditsCost: 180, starsCost: 180, affinityGain: 12, category: "kinky" },
  { id: "noir_curve_massager", name: "Noir Curve Dildo", emoji: "🖤", description: "A sleek charcoal silicone dildo with a gently curved profile and a discreet, minimalist finish.", creditsCost: 160, starsCost: 160, affinityGain: 11, category: "kinky" },
  { id: "lavender_duo_trainer", name: "Lavender Duo Anal Trainer Set", emoji: "💜", description: "A pair of connected, softly ribbed lavender anal training weights with a flexible loop for comfortable handling.", creditsCost: 150, starsCost: 150, affinityGain: 10, category: "kinky" },
  { id: "lavender_cascade_trainer", name: "Lavender Cascade Anal Trainer Set", emoji: "🪻", description: "A graduated set of four softly textured lavender anal trainers, linked by a flexible handle and finished with a subtle metallic accent.", creditsCost: 180, starsCost: 180, affinityGain: 12, category: "kinky" },
  { id: "crystal_touch_wand", name: "Crystal Touch Wand", emoji: "✨", description: "A transparent, sculpted glass wand with a polished rounded tip and a faceted handle that catches the light.", creditsCost: 190, starsCost: 190, affinityGain: 13, category: "kinky" },
  { id: "rose_arc_wearable", name: "Rose Arc Wearable Vibrator", emoji: "💗", description: "A flexible U-shaped wearable vibrator in muted rose, designed with a smooth silicone finish and a discreet metallic accent.", creditsCost: 220, starsCost: 220, affinityGain: 15, category: "kinky" },
  { id: "petal_curve_massager", name: "Petal Curve Personal Massager", emoji: "🌷", description: "A streamlined blush-pink massager with an ergonomic curved handle, soft-touch finish and understated metallic trim.", creditsCost: 190, starsCost: 190, affinityGain: 13, category: "kinky" },
  { id: "sculpted_glow_massager", name: "Sculpted Glow Body Massager", emoji: "🩷", description: "A softly sculpted body massager with a contoured central surface, delicate metallic edging and a smooth blush finish.", creditsCost: 210, starsCost: 210, affinityGain: 14, category: "kinky" },
  { id: "rose_lace_babydoll", name: "Rose Lace Babydoll Set", emoji: "🎀", description: "A romantic rose-toned babydoll set with floral lace cups, delicate adjustable straps, a flowing sheer silhouette and matching briefs.", creditsCost: 220, starsCost: 220, affinityGain: 15, category: "spicy" },
  { id: "blush_satin_chemise", name: "Blush Satin Chemise", emoji: "🌹", description: "A fluid blush satin chemise with fine shoulder straps, a softly draped silhouette and intricate lace along the neckline and hem.", creditsCost: 200, starsCost: 200, affinityGain: 14, category: "spicy" },
];

// Fulfil Stars-priced shop items after Telegram confirms payment. The unique ledger referenceId makes webhook retries idempotent.
export function getStarsShopItem(itemId: string): ShopItem | undefined {
  return SHOP_ITEMS.find((candidate) => isActiveShopItem(candidate.id) && candidate.id === itemId && candidate.starsCost);
}

export async function fulfillStarsShopPurchase(userId: string, itemId: string, paymentId: string, paidStars: number): Promise<{ item: ShopItem; duplicate: boolean }> {
  const item = getStarsShopItem(itemId);
  if (!item || !item.starsCost || paidStars !== item.starsCost) throw new Error("Shop item or Telegram Stars amount did not match the invoice");
  const existing = await db.select({ id: ledgerEntriesTable.id }).from(ledgerEntriesTable).where(eq(ledgerEntriesTable.referenceId, paymentId)).limit(1).then((rows) => rows[0]);
  if (existing) return { item, duplicate: true };
  try {
    await db.transaction(async (tx) => {
      await tx.insert(ledgerEntriesTable).values({ id: randomUUID(), userId, amount: 0, type: "SHOP_STARS_PURCHASE", referenceId: paymentId, description: item.name + " — " + item.starsCost + " Telegram Stars" });
      await tx.insert(shopInventoryTable).values({ id: randomUUID(), userId, itemId: item.id, itemName: item.name, creditsCost: 0 });
    });
  } catch (error) {
    const duplicate = await db.select({ id: ledgerEntriesTable.id }).from(ledgerEntriesTable).where(eq(ledgerEntriesTable.referenceId, paymentId)).limit(1).then((rows) => rows[0]);
    if (!duplicate) throw error;
    return { item, duplicate: true };
  }
  return { item, duplicate: false };
}

// ── Fixed, transparent boutique prices ────────────────────────────────────────
async function computeDynamicPrice(basePrice: number): Promise<{ finalPrice: number; flashActive: boolean; discountPct: number }> {
  // Fixed, published prices: never increase prices based on a user's spending history.
  return { finalPrice: Math.max(1, Math.round(basePrice)), flashActive: false, discountPct: 0 };
}

// ── GET /api/shop/items ──────────────────────────────────────────────────────
router.get("/items", async (req, res) => {
  const userId = req.dbUserId!;
  const companionId = req.query["companionId"] as string | undefined;
  await ensureDailyCredits(userId);
  const itemsWithDynamic = await Promise.all(
    SHOP_ITEMS.filter((item) => isActiveShopItem(item.id)).map(async (item) => {
      const { finalPrice } = await computeDynamicPrice(item.creditsCost);
      return {
        id: item.id,
        name: item.name,
        description: item.description,
        category: item.category,
        // Each item can be purchased with either wallet credits or Telegram Stars.
        starsCost: item.starsCost,
        creditsCost: Number(finalPrice) || item.creditsCost,
        baseCreditsCost: Number(item.creditsCost) || 0,
        affinityGain: Number(item.affinityGain) || 0,
        flashSaleActive: false,
        flashDiscountPct: 0,
        priorityMultiplier: 1.0,
        spendMultiplier: 1.0,
        affinityDiscount: 0.0,
        flashSaleApplied: false,
      };
    })
  );

  res.json(itemsWithDynamic);
});

// Create a Telegram Stars invoice for the same item shown with its Sugar Credit price.
router.post("/stars-invoice", async (req, res) => {
  const { itemId } = req.body as { itemId?: string };
  const item = itemId ? getStarsShopItem(itemId) : undefined;
  if (!item?.starsCost) { res.status(404).json({ error: "This item is not available for Stars purchase." }); return; }
  try {
    const invoiceLink = await bot.telegram.createInvoiceLink({
      title: item.name,
      description: item.name + " — boutique item",
      payload: "shop:" + item.id,
      currency: "XTR",
      prices: [{ label: item.name, amount: item.starsCost }],
      provider_token: "",
    });
    res.json({ invoiceLink });
  } catch (error) {
    console.error("[Shop] Failed to create Stars invoice:", error instanceof Error ? error.message : error);
    res.status(500).json({ error: "Could not create Telegram Stars invoice." });
  }
});

// ── GET /api/shop/inventory ──────────────────────────────────────────────────
router.get("/inventory", async (req, res) => {
  const userId = req.dbUserId!;
  const items = await db
    .select()
    .from(shopInventoryTable)
    .where(eq(shopInventoryTable.userId, userId))
    .orderBy(desc(shopInventoryTable.createdAt))
    .limit(100);
  res.json(items.map((inventoryItem) => ({
    ...inventoryItem,
    starsCost: SHOP_ITEMS.find((item) => item.id === inventoryItem.itemId)?.starsCost,
  })));
});

// ── POST /api/shop/checkout-intent ──────────────────────────────────────────
// Kept as a compatibility endpoint; checkout is transparent and never triggers pressure reminders.
router.post("/checkout-intent", async (_req, res) => {
  res.json({ ok: true, checkoutId: null });
});

// ── POST /api/shop/gift-item ─────────────────────────────────────────────────
// Send an owned inventory item as a gift into a conversation
router.post("/gift-item", async (req, res) => {
  const userId = req.dbUserId!;
  const { inventoryId, companionId } = req.body as { inventoryId: string; companionId: string };

  const inventoryItem = await db
    .select()
    .from(shopInventoryTable)
    .where(and(eq(shopInventoryTable.id, inventoryId), eq(shopInventoryTable.userId, userId)))
    .limit(1)
    .then((r) => r[0]);

  if (!inventoryItem) { res.status(404).json({ error: "Item not found in inventory" }); return; }
  if (inventoryItem.isGifted) { res.status(400).json({ error: "Item already gifted" }); return; }

  // Get conversation id
  const conv = await db
    .select()
    .from(conversationsTable)
    .where(and(eq(conversationsTable.userId, userId), eq(conversationsTable.companionId, companionId)))
    .limit(1)
    .then((r) => r[0]);

  if (!conv) { res.status(404).json({ error: "No conversation found with this companion" }); return; }

  // Get the shop item definition for affinity gain
  const shopItem = SHOP_ITEMS.find((i) => i.id === inventoryItem.itemId);
  const affinityGain = shopItem?.affinityGain ?? 3;

  const gifted = await db.transaction(async (tx) => {
    // Claim the inventory row exactly once, even if two requests arrive together.
    const claimedItem = await tx
      .update(shopInventoryTable)
      .set({ isGifted: true, giftedToCompanionId: companionId, giftedAt: new Date() })
      .where(and(
        eq(shopInventoryTable.id, inventoryId),
        eq(shopInventoryTable.userId, userId),
        eq(shopInventoryTable.isGifted, false),
      ))
      .returning({ id: shopInventoryTable.id });
    if (!claimedItem.length) return false;

    // Boost affinity
    await tx
      .update(conversationsTable)
      .set({
        affinity: sql`LEAST(${conversationsTable.affinity} + ${affinityGain}, 100)`,
        updatedAt: new Date(),
      })
      .where(eq(conversationsTable.id, conv.id));

    // Inject gift metadata into conversation as a system message
    await tx.insert(messagesTable).values({
      id: randomUUID(),
      conversationId: conv.id,
      sender: "user",
      type: "text",
      content: `[Gift sent: ${inventoryItem.itemName}] 🎁`,
    });
    return true;
  });
  if (!gifted) { res.status(409).json({ error: "This item has already been gifted." }); return; }

  const updatedConv = await db
    .select({ affinity: conversationsTable.affinity })
    .from(conversationsTable)
    .where(eq(conversationsTable.id, conv.id))
    .limit(1)
    .then((r) => r[0]);

  res.json({ ok: true, affinityGain, newAffinity: updatedConv?.affinity ?? 0, itemName: inventoryItem.itemName });
});

// ── POST /api/shop/purchase ──────────────────────────────────────────────────
router.post("/purchase", async (req, res) => {
  const userId = req.dbUserId!;
  await ensureDailyCredits(userId);
  const { itemId, companionId, checkoutId } = req.body as {
    itemId: string;
    companionId?: string;
    checkoutId?: string;
  };

  const item = SHOP_ITEMS.find((i) => isActiveShopItem(i.id) && i.id === itemId);
  if (!item) { res.status(404).json({ error: "Item not found" }); return; }


  // Compute dynamic price
  const { finalPrice, flashActive, discountPct } = await computeDynamicPrice(item.creditsCost);

  // Atomic wallet debit, ledger record and inventory grant.
  const purchaseRefId = randomUUID();
  const purchaseId = randomUUID();
  const updated = await db.transaction(async (tx) => {
    const debit = await tx.update(usersTable)
      .set({
        credits: sql`${usersTable.credits} - ${finalPrice}`,
        dailyCredits: sql`GREATEST(${usersTable.dailyCredits} - ${finalPrice}, 0)`,
        totalSpent: sql`${usersTable.totalSpent} + ${finalPrice}`,
        updatedAt: new Date(),
      })
      .where(and(eq(usersTable.id, userId), gte(usersTable.credits, finalPrice)))
      .returning({ newCredits: usersTable.credits });
    if (!debit[0]) return null;

    await tx.insert(ledgerEntriesTable).values({
      id: randomUUID(),
      userId,
      amount: -finalPrice,
      type: "SHOP_PURCHASE",
      referenceId: purchaseRefId,
      description: `${item.name} — ${finalPrice} Sugar Credits`,
      dynamicPriceApplied: finalPrice,
      basePriceSnapshot: item.creditsCost,
    });
    await tx.insert(shopInventoryTable).values({
      id: purchaseId,
      userId,
      itemId: item.id,
      itemName: item.name,
      creditsCost: finalPrice,
    });
    return debit[0];
  });

  if (!updated) {
    res.status(402).json({ code: "INSUFFICIENT_CREDITS", error: "Not enough Sugar Credits for this item.", required: finalPrice });
    return;
  }

  // Cancel whale recovery job if present (user converted!)
  if (checkoutId) {
    try {
      const checkout = await db
        .select()
        .from(abandonedCheckoutsTable)
        .where(eq(abandonedCheckoutsTable.id, checkoutId))
        .limit(1)
        .then((r) => r[0]);

      if (checkout?.id) {
        cancelWhaleJob(checkout.id);
      }
      await db
        .update(abandonedCheckoutsTable)
        .set({ convertedAt: new Date() })
        .where(eq(abandonedCheckoutsTable.id, checkoutId));
    } catch { /* silent */ }
  }

  res.json({
    success: true,
    item: { ...item, creditsCost: finalPrice },
    newCreditBalance: updated.newCredits,
    purchaseId,
    flashSaleApplied: false,
    discountPct: 0,
  });
});

// ── GET /api/shop/flash-sale ─────────────────────────────────────────────────
router.get("/flash-sale", async (_req, res) => {
  res.json({ active: false, discountPct: 0 });
});

export default router;
