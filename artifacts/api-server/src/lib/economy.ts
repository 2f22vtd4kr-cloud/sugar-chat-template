import { randomUUID } from "crypto";
import { and, eq, gte, lte } from "drizzle-orm";
import { db, usersTable, subscriptionsTable, ledgerEntriesTable } from "@workspace/db";

export const ECONOMY = {
  timezone: "Europe/Kyiv",
  dailyCredits: 5,
  premiumDailyCredits: 10,
  welcomeCredits: 15,
  textMessageCost: 1,
  imageGenerationCost: 8,
  premiumImageGenerationCost: 6,
} as const;

export function kyivDateKey(date = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: ECONOMY.timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return `${values.year}-${values.month}-${values.day}`;
}

export function nextKyivResetAt(now = new Date()): Date {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: ECONOMY.timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const values = Object.fromEntries(parts.map((part) => [part.type, Number(part.value)]));
  const nextLocalMidnightGuess = new Date(Date.UTC(values.year, values.month - 1, values.day + 1, 0, 0, 0));
  const zoned = new Intl.DateTimeFormat("en-US", {
    timeZone: ECONOMY.timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(nextLocalMidnightGuess);
  const local = Object.fromEntries(zoned.map((part) => [part.type, Number(part.value)]));
  const representedAsUtc = Date.UTC(local.year, local.month - 1, local.day, local.hour, local.minute, local.second);
  const offset = representedAsUtc - nextLocalMidnightGuess.getTime();
  return new Date(nextLocalMidnightGuess.getTime() - offset);
}

export async function hasPremiumEntitlement(userId: string, now = new Date()): Promise<boolean> {
  const user = await db.select({ isTelegramPremium: usersTable.isTelegramPremium })
    .from(usersTable).where(eq(usersTable.id, userId)).limit(1).then((rows) => rows[0]);
  if (user?.isTelegramPremium) return true;
  const subscription = await db.select({ id: subscriptionsTable.id })
    .from(subscriptionsTable)
    .where(and(
      eq(subscriptionsTable.userId, userId),
      eq(subscriptionsTable.status, "active"),
      lte(subscriptionsTable.startsAt, now),
      gte(subscriptionsTable.expiresAt, now),
    )).limit(1).then((rows) => rows[0]);
  return Boolean(subscription);
}

/** Refresh once per Kyiv calendar day. Unused daily credits expire; purchased/reward credits never do. */
export async function ensureDailyCredits(userId: string, now = new Date()) {
  const today = kyivDateKey(now);
  return db.transaction(async (tx) => {
    const user = await tx.select().from(usersTable)
      .where(eq(usersTable.id, userId))
      .for("update")
      .limit(1)
      .then((rows) => rows[0]);
    if (!user) throw new Error("User not found");

    if (user.lastDailyCreditDate === today) return user;

    const activeSubscription = user.isTelegramPremium
      ? true
      : Boolean(await tx.select({ id: subscriptionsTable.id })
        .from(subscriptionsTable)
        .where(and(
          eq(subscriptionsTable.userId, userId),
          eq(subscriptionsTable.status, "active"),
          lte(subscriptionsTable.startsAt, now),
          gte(subscriptionsTable.expiresAt, now),
        )).limit(1).then((rows) => rows[0]));
    const allowance = activeSubscription ? ECONOMY.premiumDailyCredits : ECONOMY.dailyCredits;
    const expiredDailyCredits = user.dailyCredits ?? 0;
    const nextBalance = Math.max(0, user.credits - expiredDailyCredits) + allowance;

    await tx.update(usersTable).set({
      credits: nextBalance,
      dailyCredits: allowance,
      lastDailyCreditDate: today,
      updatedAt: now,
    }).where(eq(usersTable.id, userId));

    await tx.insert(ledgerEntriesTable).values({
      id: randomUUID(),
      userId,
      amount: allowance - expiredDailyCredits,
      type: "DAILY_REFRESH",
      referenceId: randomUUID(),
      description: `Daily allowance refreshed: +${allowance} credits; ${expiredDailyCredits} unused daily credits expired`,
    });

    return { ...user, credits: nextBalance, dailyCredits: allowance, lastDailyCreditDate: today, updatedAt: now };
  });
}

export function creditWalletView(user: { credits: number; dailyCredits: number; isTelegramPremium: boolean }, now = new Date()) {
  return {
    credits: user.credits,
    dailyCredits: user.dailyCredits,
    purchasedCredits: Math.max(0, user.credits - user.dailyCredits),
    dailyAllowance: user.isTelegramPremium ? ECONOMY.premiumDailyCredits : ECONOMY.dailyCredits,
    textMessageCost: ECONOMY.textMessageCost,
    imageGenerationCost: user.isTelegramPremium ? ECONOMY.premiumImageGenerationCost : ECONOMY.imageGenerationCost,
    nextResetAt: nextKyivResetAt(now).toISOString(),
    resetTimezone: ECONOMY.timezone,
  };
}
