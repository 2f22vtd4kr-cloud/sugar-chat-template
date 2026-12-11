import { Router } from "express";
import { requireTelegramAuth } from "../middlewares/telegram-auth.js";
import { requireAdultTerms } from "../middlewares/adult-terms.js";
import { db, subscriptionsTable, ledgerEntriesTable, usersTable } from "@workspace/db";
import { eq, and, gte, lte, desc } from "drizzle-orm";
import { randomUUID } from "crypto";
import { sql } from "drizzle-orm";
import { bot } from "../bot/engine.js";

const router = Router();

export const SUBSCRIPTION_PLANS: Record<string, {
  id: string; label: string; stars: number; daysValid: number;
  description: string; benefits: string[]; bonusCredits: number;
}> = {
  weekly: {
    id: "weekly",
    label: "Sugar Premium · Weekly",
    stars: 99,
    daysValid: 7,
    description: "7 days of Premium, 10 daily Sugar Credits and lower image prices.",
    bonusCredits: 10,
    benefits: ["double_daily_credits", "discounted_images", "premium_badge", "welcome_bonus"],
  },
  monthly: {
    id: "monthly",
    label: "Sugar Premium · Monthly",
    stars: 299,
    daysValid: 30,
    description: "30 days of Premium, 10 daily Sugar Credits, lower image prices and a 50-credit welcome bonus.",
    bonusCredits: 50,
    benefits: ["double_daily_credits", "discounted_images", "premium_badge", "welcome_bonus"],
  },
};

// GET /api/plans — list all plans
router.get("/", requireTelegramAuth, requireAdultTerms, (_req, res) => {
  res.json(Object.values(SUBSCRIPTION_PLANS));
});

// GET /api/plans/active — current user's active subscription
router.get("/active", requireTelegramAuth, requireAdultTerms, async (req, res) => {
  const sub = await db
    .select()
    .from(subscriptionsTable)
    .where(
      and(
        eq(subscriptionsTable.userId, req.dbUserId!),
        eq(subscriptionsTable.status, "active"),
        lte(subscriptionsTable.startsAt, new Date()),
        gte(subscriptionsTable.expiresAt, new Date())
      )
    )
    .orderBy(desc(subscriptionsTable.expiresAt))
    .limit(1)
    .then((r) => r[0] ?? null);

  if (!sub) { res.json(null); return; }

  res.json({
    id: sub.id,
    planId: sub.planId,
    startsAt: sub.startsAt.toISOString(),
    expiresAt: sub.expiresAt.toISOString(),
    status: sub.status,
    plan: SUBSCRIPTION_PLANS[sub.planId] ?? null,
  });
});

// POST /api/plans/invoice — generate Stars invoice link for a subscription
router.post("/invoice", requireTelegramAuth, requireAdultTerms, async (req, res) => {
  const { planId } = req.body as { planId: string };
  const plan = SUBSCRIPTION_PLANS[planId];
  if (!plan) { res.status(400).json({ error: "Invalid plan" }); return; }

  try {
    const invoiceLink = await bot.telegram.createInvoiceLink({
      title: plan.label,
      description: plan.description,
      payload: `sub:${planId}`,
      currency: "XTR",
      prices: [{ label: plan.label, amount: plan.stars }],
      provider_token: "",
    });
    res.json({ invoiceLink });
  } catch (err: any) {
    console.error("[Plans] Failed to create invoice:", err?.message);
    res.status(500).json({ error: "Failed to create invoice link" });
  }
});

// Called by the bot's successful_payment handler to activate a subscription
export async function activateSubscription(userId: string, planId: string, paymentId: string) {
  const plan = SUBSCRIPTION_PLANS[planId];
  if (!plan) throw new Error(`Unknown plan: ${planId}`);

  await db.transaction(async (tx) => {
    // Telegram may redeliver the same successful_payment update.
    const alreadyProcessed = await tx.select({ id: subscriptionsTable.id })
      .from(subscriptionsTable)
      .where(eq(subscriptionsTable.starsPaymentId, paymentId))
      .limit(1).then((rows) => rows[0]);
    if (alreadyProcessed) return;

    const now = new Date();
    const current = await tx.select()
      .from(subscriptionsTable)
      .where(and(
        eq(subscriptionsTable.userId, userId),
        eq(subscriptionsTable.planId, planId),
        eq(subscriptionsTable.status, "active"),
        gte(subscriptionsTable.expiresAt, now),
      ))
      .orderBy(desc(subscriptionsTable.expiresAt))
      .limit(1).then((rows) => rows[0] ?? null);

    const startsAt = current && current.expiresAt > now ? current.expiresAt : now;
    const expiresAt = new Date(startsAt.getTime() + plan.daysValid * 24 * 60 * 60 * 1000);

    const insertedSubscription = await tx.insert(subscriptionsTable).values({
      id: randomUUID(), userId, planId, starsPaymentId: paymentId,
      startsAt, expiresAt, status: "active",
    }).onConflictDoNothing().returning({ id: subscriptionsTable.id });
    if (!insertedSubscription.length) return;

    const wallet = await tx.select().from(usersTable).where(eq(usersTable.id, userId)).for("update").limit(1).then((rows) => rows[0]);
    if (!wallet) throw new Error("User wallet not found");
    const dailyUpgrade = Math.max(0, 10 - wallet.dailyCredits);
    await tx.update(usersTable)
      .set({
        credits: sql`${usersTable.credits} + ${plan.bonusCredits + dailyUpgrade}`,
        dailyCredits: 10,
        updatedAt: now,
      })
      .where(eq(usersTable.id, userId));

    await tx.insert(ledgerEntriesTable).values({
      id: randomUUID(), userId, amount: 0, type: "SUBSCRIPTION",
      referenceId: paymentId,
      description: `${plan.label} activated — expires ${expiresAt.toLocaleDateString()}`,
    }).onConflictDoNothing();

    if (plan.bonusCredits > 0) {
      await tx.insert(ledgerEntriesTable).values({
        id: randomUUID(), userId, amount: plan.bonusCredits, type: "PREMIUM_BONUS",
        referenceId: `premium-bonus:${paymentId}`,
        description: `${plan.bonusCredits} bonus Sugar Credits with ${plan.label}`,
      }).onConflictDoNothing();
    }

    if (dailyUpgrade > 0) {
      await tx.insert(ledgerEntriesTable).values({
        id: randomUUID(), userId, amount: dailyUpgrade, type: "PREMIUM_DAILY_UPGRADE",
        referenceId: `premium-daily-upgrade:${paymentId}`,
        description: `Daily allowance increased to 10 credits for today with ${plan.label}`,
      }).onConflictDoNothing();
    }
  });
}

export default router;
