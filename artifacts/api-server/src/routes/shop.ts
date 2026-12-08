import { Router } from "express";
import { requireTelegramAuth } from "../middlewares/telegram-auth.js";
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
import { scheduleWhaleRecovery, cancelWhaleJob } from "../queues/whale-recovery-queue.js";
import { bot } from "../bot/engine.js";

const router = Router();
router.use(requireTelegramAuth);

export interface ShopItem {
  id: string;
  name: string;
  emoji: string;
  description: string;
  creditsCost: number;
  starsCost?: number;
  category: "romantic" | "spicy" | "kinky" | "luxury" | "playful";
  gradient: string;
  affinityGain: number;
}

export const SHOP_ITEMS: ShopItem[] = [
  { id: "rose_bouquet",   name: "Rose Bouquet",    emoji: "🌹", description: "A lush arrangement of crimson roses — nothing says devotion like fresh-cut beauty.",                          creditsCost: 12,  affinityGain: 3,  category: "romantic", gradient: "135deg, #7f1d1d, #991b1b" },
  { id: "wine_bottle",    name: "Wine Bottle",      emoji: "🍷", description: "A bottle of velvety red wine, perfect for an intimate evening together.",                                    creditsCost: 15,  affinityGain: 3,  category: "romantic", gradient: "135deg, #450a0a, #7f1d1d" },
  { id: "plane_ticket",   name: "Plane Ticket",     emoji: "✈️", description: "A surprise getaway for two. Where shall we escape to together?",                                             creditsCost: 25,  affinityGain: 5,  category: "romantic", gradient: "135deg, #1e1b4b, #312e81" },
  { id: "silk_pajamas",   name: "Silk Pajamas",     emoji: "🩷", description: "Whisper-soft silk, worn just for you on lazy Sunday mornings.",                                              creditsCost: 20,  affinityGain: 4,  category: "romantic", gradient: "135deg, #831843, #9d174d" },
  { id: "diamond_ring",   name: "Diamond Ring",     emoji: "💍", description: "A stunning diamond solitaire — a pledge carved in forever.",                                                  creditsCost: 55,  affinityGain: 12, category: "luxury",   gradient: "135deg, #0c4a6e, #075985" },
  { id: "vip_pass",       name: "VIP Pass",         emoji: "👑", description: "Exclusive VIP access — red-carpet treatment, reserved just for you.",                                        creditsCost: 40,  affinityGain: 8,  category: "luxury",   gradient: "135deg, #713f12, #92400e" },
  { id: "control_ball",   name: "Control Orb",      emoji: "🔮", description: "A captivating crystal orb — symbol of delicious surrender and power exchange.",                              creditsCost: 300, affinityGain: 30, category: "luxury",   gradient: "135deg, #4c1d95, #7c3aed" },
  { id: "piercing_set",   name: "Piercing Set",     emoji: "✨", description: "Delicate surgical-steel body jewelry for a bold new statement.",                                              creditsCost: 165, affinityGain: 18, category: "luxury",   gradient: "135deg, #0c4a6e, #164e63" },
  { id: "body_lotion",    name: "Body Lotion",      emoji: "🧴", description: "Silky smooth premium lotion — slide it over every curve with care.",                                         creditsCost: 20,  affinityGain: 4,  category: "playful",  gradient: "135deg, #14532d, #166534" },
  { id: "cat_ears",       name: "Cat Ears",         emoji: "🐱", description: "Mischievous velvet cat ears that hint at a playful alter ego.",                                              creditsCost: 22,  affinityGain: 5,  category: "playful",  gradient: "135deg, #581c87, #6b21a8" },
  { id: "lace_lingerie",  name: "Lace Lingerie",    emoji: "👙", description: "Sheer black lace lingerie — designed to be appreciated and removed slowly.",                                 creditsCost: 75,  affinityGain: 15, category: "spicy",    gradient: "135deg, #1c1917, #292524" },
  { id: "bondage_rope",   name: "Bondage Rope",     emoji: "🪢", description: "Soft shibari rope — trust woven into every knot.",                                                          creditsCost: 35,  affinityGain: 8,  category: "kinky",    gradient: "135deg, #7c2d12, #9a3412" },
  { id: "dildo",          name: "Pleasure Wand",    emoji: "💜", description: "A smooth, premium pleasure wand — for moments when imagination needs company.",                              creditsCost: 35,  affinityGain: 8,  category: "kinky",    gradient: "135deg, #4c1d95, #5b21b6" },
  { id: "anal_plug",      name: "Jewel Plug",       emoji: "💎", description: "A polished stainless plug with a glittering jewel base — beauty meets sensation.",                           creditsCost: 45,  affinityGain: 10, category: "kinky",    gradient: "135deg, #0f172a, #1e293b" },
  { id: "lubricant",      name: "Lubricant",        emoji: "🫧", description: "Premium silicone-based lubricant — silky, long-lasting, never sticky.",                                     creditsCost: 18,  affinityGain: 4,  category: "kinky",    gradient: "135deg, #065f46, #047857" },
  { id: "rose_pulse_wand", name: "Rose Pulse Wand", emoji: "🌸", description: "A sculpted blush-pink massager with a soft-touch finish and intuitive controls — a polished addition to a private self-care ritual.", creditsCost: 0, starsCost: 180, affinityGain: 12, category: "kinky", gradient: "135deg, #8f5366, #d99aa6" },
  { id: "duo_arc_massager", name: "Duo Arc Massager", emoji: "💗", description: "A sleek dual-ended design in muted rose, finished with a smooth matte surface and a refined metallic accent.", creditsCost: 0, starsCost: 220, affinityGain: 14, category: "kinky", gradient: "135deg, #945a70, #e3a3ad" },
  { id: "blush_hour_corset", name: "Blush Hour Corset", emoji: "🎀", description: "A sheer blush corset with structured cups, delicate seams and a softly sculpted silhouette — romantic tailoring with a modern finish.", creditsCost: 0, starsCost: 240, affinityGain: 15, category: "spicy", gradient: "135deg, #986778, #e4b0b5" },
  { id: "afterglow_stockings", name: "Afterglow Lace Stockings", emoji: "🩰", description: "Translucent rose-taupe stockings topped with intricate floral lace and satin bows — an elegant finishing touch.", creditsCost: 0, starsCost: 120, affinityGain: 8, category: "spicy", gradient: "135deg, #916c73, #d8aeb0" },
  { id: "midnight_muse_bodysuit", name: "Midnight Muse Bodysuit", emoji: "🌹", description: "A delicate lace-and-mesh bodysuit with floral detailing, refined straps and a graceful, sculpted fit.", creditsCost: 0, starsCost: 260, affinityGain: 16, category: "spicy", gradient: "135deg, #79505f, #c88d9b" },
  { id: "blush_aura_massager", name: "Blush Aura Massager", emoji: "🌸", description: "A sculptural blush-pink personal massager with a soft-touch body, rounded contours and a refined rose-gold detail.", creditsCost: 0, starsCost: 180, affinityGain: 12, category: "kinky", gradient: "135deg, #8e6574, #d5a4ad" },
  { id: "noir_curve_massager", name: "Noir Curve Massager", emoji: "🖤", description: "A sleek charcoal personal massager with a gently curved profile and a discreet, minimalist finish.", creditsCost: 0, starsCost: 160, affinityGain: 11, category: "kinky", gradient: "135deg, #30343a, #65616a" },
  { id: "lavender_duo_trainer", name: "Lavender Duo Trainer", emoji: "💜", description: "A pair of connected, softly ribbed lavender training weights with a flexible loop for comfortable handling.", creditsCost: 0, starsCost: 150, affinityGain: 10, category: "kinky", gradient: "135deg, #8b729b, #c6a9c9" },
  { id: "lavender_cascade_trainer", name: "Lavender Cascade Trainer", emoji: "🪻", description: "A graduated set of four softly textured lavender training weights, linked by a flexible handle and finished with a subtle metallic accent.", creditsCost: 0, starsCost: 180, affinityGain: 12, category: "kinky", gradient: "135deg, #897397, #c6a9cb" },
  { id: "crystal_touch_wand", name: "Crystal Touch Wand", emoji: "✨", description: "A transparent, sculpted glass wand with a polished rounded tip and a faceted handle that catches the light.", creditsCost: 0, starsCost: 190, affinityGain: 13, category: "kinky", gradient: "135deg, #8d7480, #d7b5bf" },
  { id: "rose_arc_wearable", name: "Rose Arc Wearable", emoji: "💗", description: "A flexible U-shaped wearable massager in muted rose, designed with a smooth silicone finish and a discreet metallic accent.", creditsCost: 0, starsCost: 220, affinityGain: 15, category: "kinky", gradient: "135deg, #956c7b, #d8a5b0" },
  { id: "petal_curve_massager", name: "Petal Curve Massager", emoji: "🌷", description: "A streamlined blush-pink massager with an ergonomic curved handle, soft-touch finish and understated metallic trim.", creditsCost: 0, starsCost: 190, affinityGain: 13, category: "kinky", gradient: "135deg, #986b7a, #d8a7af" },
  { id: "sculpted_glow_massager", name: "Sculpted Glow Massager", emoji: "🩷", description: "A softly sculpted body massager with a contoured central surface, delicate metallic edging and a smooth blush finish.", creditsCost: 0, starsCost: 210, affinityGain: 14, category: "kinky", gradient: "135deg, #986d7c, #d9aab3" },
  { id: "rose_lace_babydoll", name: "Rose Lace Babydoll Set", emoji: "🎀", description: "A romantic rose-toned babydoll set with floral lace cups, delicate adjustable straps, a flowing sheer silhouette and matching briefs.", creditsCost: 0, starsCost: 220, affinityGain: 15, category: "spicy", gradient: "135deg, #936d78, #d7a9ac" },
  { id: "blush_satin_chemise", name: "Blush Satin Chemise", emoji: "🌹", description: "A fluid blush satin chemise with fine shoulder straps, a softly draped silhouette and intricate lace along the neckline and hem.", creditsCost: 0, starsCost: 200, affinityGain: 14, category: "spicy", gradient: "135deg, #956d78, #d9aeb0" },
];

// Fulfil Stars-priced shop items after Telegram confirms payment. The unique ledger referenceId makes webhook retries idempotent.
export async function fulfillStarsShopPurchase(userId: string, itemId: string, paymentId: string, paidStars: number): Promise<{ item: ShopItem; duplicate: boolean }> {
  const item = SHOP_ITEMS.find((candidate) => candidate.id === itemId && candidate.starsCost);
  if (!item || !item.starsCost || paidStars !== item.starsCost) throw new Error("Shop item or Telegram Stars amount did not match the invoice");
  const existing = await db.select({ id: ledgerEntriesTable.id }).from(ledgerEntriesTable).where(eq(ledgerEntriesTable.referenceId, paymentId)).limit(1).then((rows) => rows[0]);
  if (existing) return { item, duplicate: true };
  try {
    await db.transaction(async (tx) => {
      await tx.insert(ledgerEntriesTable).values({ id: randomUUID(), userId, amount: 0, type: "SHOP_STARS_PURCHASE", referenceId: paymentId, description: item.emoji + " " + item.name + " — " + item.starsCost + " Telegram Stars" });
      await tx.insert(shopInventoryTable).values({ id: randomUUID(), userId, itemId: item.id, itemName: item.name, creditsCost: 0 });
    });
  } catch (error) {
    const duplicate = await db.select({ id: ledgerEntriesTable.id }).from(ledgerEntriesTable).where(eq(ledgerEntriesTable.referenceId, paymentId)).limit(1).then((rows) => rows[0]);
    if (!duplicate) throw error;
    return { item, duplicate: true };
  }
  return { item, duplicate: false };
}

// ── Dynamic Pricing Matrix ───────────────────────────────────────────────────
// P_dynamic = P_base × (1 + α × S_spend) × (1 − β × A_affinity) × (1 − γ × M_flash)
// α = 0.15 (whale escalation), β = 0.20 (affinity loyalty), γ = 0.15 (flash discount)

const ALPHA = 0.15;
const BETA  = 0.20;
const GAMMA = 0.15;

async function getActiveFlashSale(): Promise<{ active: boolean; discountPct: number }> {
  try {
    const now = new Date();
    const sale = await db
      .select()
      .from(flashSalesTable)
      .where(and(eq(flashSalesTable.active, true), gte(flashSalesTable.expiresAt, now)))
      .limit(1)
      .then((r) => r[0]);
    return sale ? { active: true, discountPct: sale.discountPct } : { active: false, discountPct: 0 };
  } catch {
    return { active: false, discountPct: 0 };
  }
}

async function computeDynamicPrice(
  basePrice: number,
  userId: string,
  companionId?: string
): Promise<{ finalPrice: number; flashActive: boolean; discountPct: number }> {
  // S_spend: normalized historical spend (0.0 – 1.0)
  let totalSpentResult = 0;
  try {
    const result = await db
      .select({ total: sum(ledgerEntriesTable.amount) })
      .from(ledgerEntriesTable)
      .where(and(eq(ledgerEntriesTable.userId, userId), eq(ledgerEntriesTable.type, "SHOP_PURCHASE")))
      .then((r) => r[0]);
    totalSpentResult = Math.abs(Number(result?.total ?? 0));
  } catch { /* no spend history */ }
  const S_spend = Math.min(totalSpentResult / 1000, 1.0);

  // A_affinity: normalized companion affinity (0.0 – 1.0)
  let A_affinity = 0.0;
  if (companionId) {
    try {
      const conv = await db
        .select({ affinity: conversationsTable.affinity })
        .from(conversationsTable)
        .where(and(eq(conversationsTable.userId, userId), eq(conversationsTable.companionId, companionId)))
        .limit(1)
        .then((r) => r[0]);
      A_affinity = (conv?.affinity ?? 0) / 100;
    } catch { /* no conversation */ }
  }

  // M_flash: active flash sale
  const flash = await getActiveFlashSale();
  const M_flash = flash.active ? flash.discountPct : 0;

  const finalPrice = Math.max(
    1,
    Math.round(basePrice * (1 + ALPHA * S_spend) * (1 - BETA * A_affinity) * (1 - M_flash))
  );

  return { finalPrice, flashActive: flash.active, discountPct: M_flash };
}

// ── GET /api/shop/items ──────────────────────────────────────────────────────
router.get("/items", async (req, res) => {
  const userId = req.dbUserId!;
  const companionId = req.query["companionId"] as string | undefined;
  const flash = await getActiveFlashSale();

  const itemsWithDynamic = await Promise.all(
    SHOP_ITEMS.map(async (item) => {
      const { finalPrice } = item.starsCost ? { finalPrice: 0 } : await computeDynamicPrice(item.creditsCost, userId, companionId);
      return {
        ...item,
        creditsCost:       Number(finalPrice)          || item.creditsCost,
        baseCreditsCost:   Number(item.creditsCost)    || 0,
        affinityGain:      Number(item.affinityGain)   || 0,
        flashSaleActive:   flash.active                ?? false,
        flashDiscountPct:  Number(flash.discountPct)   || 0,
        priorityMultiplier: 1.0,
        spendMultiplier:    1.0,
        affinityDiscount:   0.0,
        flashSaleApplied:   flash.active               ?? false,
      };
    })
  );

  res.json(itemsWithDynamic);
});

// ── POST /api/shop/stars-invoice ─────────────────────────────────────────────
router.post("/stars-invoice", async (req, res) => {
  const { itemId } = req.body as { itemId: string };
  const item = SHOP_ITEMS.find((candidate) => candidate.id === itemId && candidate.starsCost);
  if (!item?.starsCost) { res.status(404).json({ error: "Stars-priced item not found" }); return; }
  try {
    const invoiceLink = await bot.telegram.createInvoiceLink({ title: item.name, description: item.description, payload: "shop:" + item.id, currency: "XTR", prices: [{ label: item.name, amount: item.starsCost }], provider_token: "" });
    res.json({ invoiceLink, stars: item.starsCost });
  } catch (err: any) {
    console.error("[Stars] Failed to create shop invoice:", err?.message);
    res.status(500).json({ error: "Failed to create Stars invoice" });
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
// Called when user opens item detail — starts 15-min whale recovery timer
router.post("/checkout-intent", async (req, res) => {
  const userId = req.dbUserId!;
  const { itemId, telegramChatId } = req.body as { itemId: string; telegramChatId?: number };

  const item = SHOP_ITEMS.find((i) => i.id === itemId);
  if (!item) { res.status(404).json({ error: "Item not found" }); return; }
  if (item.starsCost) { res.status(400).json({ error: "This item must be purchased with Telegram Stars" }); return; }

  // Cancel any existing pending timer for this user (they changed item)
  try {
    const existing = await db
      .select()
      .from(abandonedCheckoutsTable)
      .where(and(eq(abandonedCheckoutsTable.userId, userId), eq(abandonedCheckoutsTable.convertedAt, null as any)))
      .orderBy(desc(abandonedCheckoutsTable.createdAt))
      .limit(1)
      .then((r) => r[0]);

    if (existing?.id) {
      cancelWhaleJob(existing.id);
    }
  } catch { /* silent */ }

  const expiresAt = new Date(Date.now() + 15 * 60 * 1000);
  const checkoutId = randomUUID();

  // Persist abandoned checkout record
  try {
    await db.insert(abandonedCheckoutsTable).values({
      id: checkoutId,
      userId,
      itemId,
      itemName: item.name,
      basePrice: item.creditsCost,
      bullJobId: null,
      expiresAt,
    });
  } catch { /* silent — non-critical */ }

  // Schedule in-memory recovery timer (15 min) — no Redis needed
  scheduleWhaleRecovery({ userId, itemId, itemName: item.name, basePrice: item.creditsCost, telegramChatId, checkoutId });

  res.json({ ok: true, checkoutId, expiresAt: expiresAt.toISOString() });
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

  await db.transaction(async (tx) => {
    // Mark item as gifted
    await tx
      .update(shopInventoryTable)
      .set({ isGifted: true, giftedToCompanionId: companionId, giftedAt: new Date() })
      .where(eq(shopInventoryTable.id, inventoryId));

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
  });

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
  const { itemId, companionId, checkoutId } = req.body as {
    itemId: string;
    companionId?: string;
    checkoutId?: string;
  };

  const item = SHOP_ITEMS.find((i) => i.id === itemId);
  if (!item) { res.status(404).json({ error: "Item not found" }); return; }
  if (item.starsCost) { res.status(400).json({ error: "This item must be purchased with Telegram Stars" }); return; }

  // Compute dynamic price
  const { finalPrice, flashActive, discountPct } = await computeDynamicPrice(
    item.creditsCost,
    userId,
    companionId
  );

  // ── Atomic double-spend prevention ──────────────────────────────────────────
  // Single UPDATE that atomically checks AND deducts credits in one statement.
  // If credits < finalPrice, the WHERE clause fails → 0 rows updated → we return 400.
  const purchaseRefId = randomUUID();
  const purchaseId    = randomUUID();

  const updated = await db
    .update(usersTable)
    .set({
      credits:    sql`${usersTable.credits} - ${finalPrice}`,
      totalSpent: sql`${usersTable.totalSpent} + ${finalPrice}`,
      updatedAt:  new Date(),
    })
    .where(
      and(
        eq(usersTable.id, userId),
        gte(usersTable.credits, finalPrice)   // atomic guard — prevents double-spend
      )
    )
    .returning({ newCredits: usersTable.credits });

  if (!updated.length) {
    res.status(400).json({ error: "Insufficient credits", required: finalPrice });
    return;
  }

  // Record in ledger with pricing metadata
  await db.insert(ledgerEntriesTable).values({
    id: randomUUID(),
    userId,
    amount: -finalPrice,
    type: "SHOP_PURCHASE",
    referenceId: purchaseRefId,
    description: `${item.emoji} ${item.name} — ${finalPrice} credits${flashActive ? " (flash sale)" : ""}`,
    dynamicPriceApplied: finalPrice,
    basePriceSnapshot: item.creditsCost,
  });

  // Add to inventory
  await db.insert(shopInventoryTable).values({
    id: purchaseId,
    userId,
    itemId: item.id,
    itemName: item.name,
    creditsCost: finalPrice,
  });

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
    newCreditBalance: updated[0]!.newCredits,
    purchaseId,
    flashSaleApplied: flashActive,
    discountPct,
  });
});

// ── GET /api/shop/flash-sale ─────────────────────────────────────────────────
router.get("/flash-sale", async (_req, res) => {
  const flash = await getActiveFlashSale();
  res.json(flash);
});

export default router;
