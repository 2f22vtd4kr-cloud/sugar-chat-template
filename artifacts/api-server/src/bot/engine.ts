import { Telegraf, Markup, type Context } from "telegraf";
import { config } from "../lib/config.js";
import { CURRENT_TERMS_VERSION } from "../middlewares/adult-terms.js";
import {
  db,
  usersTable,
  companionsTable,
  conversationsTable,
  messagesTable,
  ledgerEntriesTable,
  conversationCheckpointsTable,
  galleryEntitlementsTable,
  subscriptionsTable,
} from "@workspace/db";
import { eq, and, desc, lt, isNull, or, gte, lte } from "drizzle-orm";
import { randomUUID } from "crypto";
import { processTextJob } from "../queues/text-queue.js";
import { processImageJob } from "../queues/image-queue.js";
import { sql } from "drizzle-orm";
import { DEFAULT_COMPANIONS } from "../lib/companion-catalog.js";
import { GALLERY_COMPANION_ID, GALLERY_PRICE_STARS, galleryPaymentDecision, isValidGalleryInvoice, isMonthlyVipActive } from "../lib/gallery-contract.mjs";
import { inspectCompanionMessage } from "../lib/content-safety.mjs";

export const bot = new Telegraf(config.telegramBotToken);

async function hasActiveMonthlyVip(userId: string, now = new Date()): Promise<boolean> {
  const active = await db.select({ status: subscriptionsTable.status, startsAt: subscriptionsTable.startsAt, expiresAt: subscriptionsTable.expiresAt })
    .from(subscriptionsTable)
    .where(and(
      eq(subscriptionsTable.userId, userId),
      eq(subscriptionsTable.planId, "monthly"),
      eq(subscriptionsTable.status, "active"),
      lte(subscriptionsTable.startsAt, now),
      gte(subscriptionsTable.expiresAt, now),
    )).orderBy(desc(subscriptionsTable.expiresAt)).limit(1).then((rows) => rows[0]);
  return isMonthlyVipActive(active, now);
}

async function refundTelegramStars(ctx: Context, telegramUserId: number, chargeId: string): Promise<boolean> {
  try {
    await (ctx.telegram as any).callApi("refundStarPayment", {
      user_id: telegramUserId,
      telegram_payment_charge_id: chargeId,
    });
    return true;
  } catch (error) {
    console.error("[Gallery] Telegram Stars refund failed:", error instanceof Error ? error.message : "unknown error");
…[1 chars truncated — re-run with head/grep/tail for full output]…
rn;
          }
          await ctx.reply("This gallery payment was already processed. Reopen Vivienne's profile to refresh access.");
          return;
        }

        await ctx.reply("Private portrait unlocked permanently. Return to Vivienne's profile to view it.");
      } catch (err) {
        console.error("[Gallery] Entitlement fulfilment failed:", err instanceof Error ? err.message : "unknown error");
        await ctx.reply("Payment received. Your portrait is being unlocked. Please reopen the profile in a moment.");
      }
      return;
    }

    // Subscription payment
    if (payload.startsWith("sub:")) {
      const planId = payload.slice(4);
      try {
        const { activateSubscription, SUBSCRIPTION_PLANS } = await import("../routes/plans.js");
        const plan = SUBSCRIPTION_PLANS[planId];
        if (!plan || payment.total_amount !== plan.stars) {
          console.error("[Bot] Rejected subscription payment with invalid payload or amount", { amount: payment.total_amount });
          await ctx.reply("Your payment was received, but the subscription could not be verified. Please contact support with your Telegram receipt.");
          return;
        }
        await activateSubscription(user.id, planId, paymentId);
        const planNames: Record<string, string> = {
          weekly: "Weekly Pass",
          monthly: "Monthly VIP",
        };
        await ctx.reply(
          `✅ Subscription activated!\n\nYour ${planNames[planId] ?? planId} is now active.\n\nEnjoy unlimited chats! Use /start to continue.`
        );
      } catch (err) {
        console.error("[Bot] Subscription activation failed:", err);
        await ctx.reply(
          "Payment received. Your subscription is being activated. Please wait a moment."
        );
      }
      return;
    }

    // Stars-priced boutique item payment.
    if (payload.startsWith("shop:")) {
      const itemId = payload.slice("shop:".length);
      try {
        const { fulfillStarsShopPurchase } = await import("../routes/shop.js");
        const result = await fulfillStarsShopPurchase(user.id, itemId, paymentId, payment.total_amount);
        await ctx.reply(result.duplicate
          ? "Your payment for " + result.item.name + " was already processed. The item is in your inventory."
          : result.item.name + " added to your inventory.\n\nPaid: " + result.item.starsCost + " Telegram Stars\n\nOpen your inventory to send it to Vivienne.");
      } catch (err) {
        console.error("[Bot] Shop Stars purchase fulfilment failed:", err);
        await ctx.reply("Your Stars payment was received, but the boutique item could not be added automatically. Please contact support with your Telegram payment receipt.");
      }
      return;
    }

    // Credit pack payment
    const pkg = STARS_PACKAGES[payload];

    if (!pkg) {
      await ctx.reply(
        "Payment received but package not found. Please contact support."
      );
      return;
    }

    await db.transaction(async (tx) => {
      await tx
        .update(usersTable)
        .set({ credits: sql`${usersTable.credits} + ${pkg.credits}` })
        .where(eq(usersTable.id, user.id));

      await tx.insert(ledgerEntriesTable).values({
        id: randomUUID(),
        userId: user.id,
        amount: pkg.credits,
        type: "DEPOSIT",
        referenceId: paymentId,
        description: `${pkg.label} — ${pkg.credits} credits (${pkg.stars} Stars)`,
      });
    });

    const updatedUser = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.id, user.id))
      .limit(1)
      .then((r) => r[0]!);

  await ctx.reply(
    `Payment confirmed.\n\n+${pkg.credits} credits added.\nNew balance: ${updatedUser.credits} credits\n\nEnjoy chatting.`
  );
});

// ── Companion selection ──────────────────────────────────────────────────────
async function selectCompanion(ctx: Context, companionId: string): Promise<void> {
  if (!ctx.from) {
    await ctx.reply("Open this in a Telegram chat to select a companion.");
    return;
  }

  const { id: telegramId, username } = ctx.from;
  const user = await upsertUser(telegramId, username);
  const chatId = ctx.chat?.id;

  if (!chatId) {
    await ctx.reply("Open this in a Telegram chat to select a companion.");
    return;
  }

  const companion = await db
    .select()
    .from(companionsTable)
    .where(eq(companionsTable.id, companionId))
    .limit(1)
    .then((r) => r[0]);

  if (!companion) {
    await ctx.reply(
      "Companion not found. Use /start to refresh the companion list."
    );
    return;
  }

  let conversation = await db
    .select()
    .from(conversationsTable)
    .where(
      and(
        eq(conversationsTable.userId, user.id),
        eq(conversationsTable.companionId, companionId)
      )
    )
    .limit(1)
    .then((r) => r[0]);

  if (!conversation) {
    const convId = randomUUID();
    await db.insert(conversationsTable).values({
      id: convId,
      userId: user.id,
      companionId,
      affinity: 0,
    });
    await db.insert(messagesTable).values({
      id: randomUUID(),
      conversationId: convId,
      sender: "companion",
      type: "text",
      content: companion.greetingText,
    });
    conversation = await db
      .select()
      .from(conversationsTable)
      .where(eq(conversationsTable.id, convId))
      .limit(1)
      .then((r) => r[0]!);
  }

  activeSessions.set(chatId, {
    companionId,
    conversationId: conversation.id,
    companionName: companion.name,
  });

  await ctx.reply(
    `You're now chatting with *${companion.name}*.\n\nAffinity: ${conversation.affinity}/100\n\nSend a message to chat.\n/image — generate a picture (3 credits)\n/savechat — save context\n/prompt — customize dialogue\n/cancel — exit`,
    { parse_mode: "Markdown" }
  );
  await ctx.reply(companion.greetingText);
}

bot.action(/^companion:(.+)$/, async (ctx) => {
  await ctx.answerCbQuery();
  await selectCompanion(ctx, ctx.match[1]);
});

// Credit vault action
bot.action("credits", async (ctx) => {
  const { id: telegramId, username } = ctx.from;
  const user = await upsertUser(telegramId, username);
  await ctx.answerCbQuery();
  await ctx.reply(
    `Credit balance\n\nCurrent balance: ${user.credits} credits`,
    Markup.inlineKeyboard([
      [Markup.button.callback("Buy with Stars", "buy_menu")],
      [Markup.button.webApp("Open Credit Store", MINI_APP_BASE)],
    ])
  );
});

// ── /image ───────────────────────────────────────────────────────────────────
bot.command("image", async (ctx) => {
  const chatId = ctx.chat.id;
  const session = activeSessions.get(chatId);

  if (!session) {
    await ctx.reply(
      "No active companion session. Use /start to choose a companion."
    );
    return;
  }

  const { id: telegramId, username } = ctx.from;
  const user = await upsertUser(telegramId, username);

  const hasFreeImage = user.freeImagesSent < 1;
  if (!hasFreeImage && user.credits < 3) {
    await ctx.reply(
      `Not enough credits. You need 3 credits for an image. You have ${user.credits}.`,
      Markup.inlineKeyboard([
        [Markup.button.callback("Buy credits", "buy_menu")],
      ])
    );
    return;
  }

  const prompt =
    ctx.message.text.replace("/image", "").trim() || "a beautiful portrait";

  const promptSafety = inspectCompanionMessage(prompt);
  if (promptSafety) {
    await ctx.reply(promptSafety.code === "UNDERAGE_SELF_DISCLOSURE"
      ? "Sugar Chat is for adults only. If you are under 18, you cannot use this service. Nothing was sent or charged."
      : "This prompt contains wording that may sexualize a person under 18 or an age-ambiguous character. Nothing was sent or charged. Please rephrase it so every participant is clearly an adult and consenting.");
    return;
  }
  }

  await db.transaction(async (tx) => {
    if (hasFreeImage) {
      await tx
        .update(usersTable)
        .set({ freeImagesSent: sql`${usersTable.freeImagesSent} + 1` })
        .where(eq(usersTable.id, user.id));
    } else {
      await tx
        .update(usersTable)
        .set({ credits: sql`${usersTable.credits} - 3` })
        .where(eq(usersTable.id, user.id));
      await tx.insert(ledgerEntriesTable).values({
        id: randomUUID(),
        userId: user.id,
        amount: -3,
        type: "IMAGE_COST",
        referenceId: randomUUID(),
        description: `Image from ${session.companionName}`,
      });
    }
  });

  await ctx.reply("Generating your image… this takes a moment. 🎨");

  const ledgerEntryId = randomUUID();
  // Fire-and-forget — no Redis needed
  void processImageJob({
    conversationId: session.conversationId,
    userId: user.id,
    companionId: session.companionId,
    companionName: session.companionName,
    prompt,
    ledgerEntryId,
    telegramChatId: chatId,
    botToken: config.telegramBotToken,
  }).catch((err) => console.error("[Bot] processImageJob failed:", err));

  await db.insert(messagesTable).values({
    id: randomUUID(),
    conversationId: session.conversationId,
    sender: "user",
    type: "text",
    content: `/image ${prompt}`,
  });
});

// ── Text message handler ─────────────────────────────────────────────────────
bot.on("text", async (ctx) => {
  const chatId = ctx.chat.id;
  const activeSession = activeSessions.get(chatId);

  if (!activeSession) {
    await ctx.reply("Open Vivienne's profile first using /start.");
    return;
  }

  const userText = ctx.message.text;
  const messageSafety = inspectCompanionMessage(userText);
  if (messageSafety) {
    await ctx.reply(messageSafety.code === "UNDERAGE_SELF_DISCLOSURE"
      ? "Sugar Chat is for adults only. If you are under 18, you cannot use this service. Your message was not sent or charged."
      : "This message contains wording that may sexualize a person under 18 or an age-ambiguous character. It was not sent or saved, and no credits were used. Please rephrase it so every participant is clearly an adult and consenting.");
    return;
  }
  }

  const { id: telegramId, username } = ctx.from;
  const user = await upsertUser(telegramId, username);

  if (user.credits < 1) {
    await ctx.reply(
      `Out of credits.\n\nTop up to keep chatting:`,
      Markup.inlineKeyboard([
        [Markup.button.callback("Buy credits with Stars", "buy_menu")],
      ])
    );
    return;
  }

  await db.transaction(async (tx) => {
    await tx
      .update(usersTable)
      .set({ credits: sql`${usersTable.credits} - 1` })
      .where(eq(usersTable.id, user.id));
    await tx.insert(ledgerEntriesTable).values({
      id: randomUUID(),
      userId: user.id,
      amount: -1,
      type: "TEXT_COST",
      referenceId: randomUUID(),
      description: `Chat with ${activeSession.companionName}`,
    });
  });

  const userMsgId = randomUUID();
  await db.insert(messagesTable).values({
    id: userMsgId,
    conversationId: activeSession.conversationId,
    sender: "user",
    type: "text",
    content: userText,
  });

  const recentMessages = await db
    .select()
    .from(messagesTable)
    .where(eq(messagesTable.conversationId, activeSession.conversationId))
    .orderBy(sql`created_at DESC`)
    .limit(10);

  const companion = await db
    .select()
    .from(companionsTable)
    .where(eq(companionsTable.id, activeSession.companionId))
    .limit(1)
    .then((r) => r[0]!);

  const contextMessages = recentMessages
    .reverse()
    .filter((m) => m.id !== userMsgId)
    .map((m) => ({
      role: (m.sender === "user" ? "user" : "assistant") as "user" | "assistant",
      content: m.content,
    }));

  contextMessages.push({ role: "user", content: userText });

  // Fetch current affinity so the worker can inject the correct intimacy tier prefix
  const currentConv = await db
    .select({ affinity: conversationsTable.affinity })
    .from(conversationsTable)
    .where(eq(conversationsTable.id, activeSession.conversationId))
    .limit(1)
    .then((r) => r[0]);

  // Fire-and-forget — no Redis needed
  void processTextJob({
    conversationId: activeSession.conversationId,
    userId: user.id,
    companionId: activeSession.companionId,
    userMessageId: userMsgId,
    systemPrompt: companion.systemPrompt,
    messages: contextMessages,
    telegramChatId: chatId,
    botToken: config.telegramBotToken,
    affinityLevel: currentConv?.affinity ?? 0,
  }).catch((err) => console.error("[Bot] processTextJob failed:", err));

  await ctx.sendChatAction("typing");
});

// ── Daily Tarot ──────────────────────────────────────────────────────────────
async function sendDailyTarotToUser(
  user: typeof usersTable.$inferSelect
): Promise<void> {
  try {
    const topConv = await db
      .select({ companionId: conversationsTable.companionId })
      .from(conversationsTable)
      .where(eq(conversationsTable.userId, user.id))
      .orderBy(desc(conversationsTable.affinity))
      .limit(1)
      .then((r) => r[0]);

    if (!topConv) return;

    const companion = await db
      .select()
      .from(companionsTable)
      .where(eq(companionsTable.id, topConv.companionId))
      .limit(1)
      .then((r) => r[0]);

    if (!companion) return;

    const TAROT_CARDS = ["The Wanderer", "The Maker", "The Listener", "The Gardener", "The Crossing", "The Voyager", "The Lantern", "The Tide", "The Break", "The Constellation"];
    const card = TAROT_CARDS[Math.floor(Math.random() * TAROT_CARDS.length)]!;

    const response = await fetch(
      `${config.llmBaseUrl.replace(/\/$/, "")}/chat/completions`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${config.llmApiKey}`,
          "Content-Type": "application/json",
          "HTTP-Referer": "https://sugarchat.app",
          "X-Title": "Sugar Chat Daily Tarot",
        },
        body: JSON.stringify({
          model: config.llmModel,
          max_tokens: config.llmMaxTokens,
          messages: [
            {
              role: "system",
              content: `You are ${companion.name}. ${companion.systemPrompt}`,
            },
            {
              role: "user",
              content: `Generate a short, mystical and deeply romantic morning tarot reading. The card drawn is "${card}". Speak in your characteristic tone, weave in the card's intimate meaning, and end with one alluring question. Keep it under 180 words.`,
            },
          ],
        }),
      }
    );

    if (!response.ok) return;
    const data = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const reading = data.choices?.[0]?.message?.content ?? "";
    if (!reading) return;

    const message = `🔮 *Good morning, darling...*\n\n*${companion.name}* drew **${card}** for you today:\n\n${reading}`;
    await bot.telegram.sendMessage(Number(user.telegramId), message, {
      parse_mode: "Markdown",
    });

    await db
      .update(usersTable)
      .set({ lastTarotSentAt: new Date() })
      .where(eq(usersTable.id, user.id));

    console.log(
      `[DailyTarot] Sent to user ${user.id} (${user.username}) card: ${card}`
    );
  } catch (err) {
    console.error(`[DailyTarot] Failed for user ${user.id}:`, err);
  }
}

async function runDailyTarotJob(): Promise<void> {
  try {
    const cutoff = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const eligible = await db
      .select()
      .from(usersTable)
      .where(
        and(
          eq(usersTable.dailyTarotEnabled, true),
          or(isNull(usersTable.lastTarotSentAt), lt(usersTable.lastTarotSentAt, cutoff))
        )
      )
      .limit(50);

    if (eligible.length > 0) {
      console.log(`[DailyTarot] Processing ${eligible.length} users`);
      for (const user of eligible) {
        await sendDailyTarotToUser(user);
        await new Promise((r) => setTimeout(r, 300));
      }
    }
  } catch (err) {
    console.error("[DailyTarot] Job error:", err);
  }
}

// ── Global error handler — prevents a single handler crash from killing polling
bot.catch((err, ctx) => {
  console.error("[Bot] Handler error on update", ctx?.update?.update_id, err);
  // Swallow the error — bot keeps running
});

// ── Bot startup ──────────────────────────────────────────────────────────────
export function startBot(): void {
  // Register commands with Telegram so they appear in the command menu
  bot.telegram
    .setMyCommands([
      { command: "start",          description: "♻️ Start the dialogue" },
      { command: "help",           description: "🛟 Bot description & functionality" },
      { command: "checkpoint",     description: "💾 Make checkpoint to restore conversation later" },
      { command: "give_me_energy", description: "Get accumulated energy" },
      { command: "affiliate",      description: "🤝 Become an affiliate partner" },
      { command: "prompt",         description: "🖼️ Reveal the prompt / customize dialogue" },
      { command: "savechat",       description: "💾 Save current conversation context" },
      { command: "energy",         description: "Check your credit balance" },
      { command: "image",          description: "🖼️ Generate an AI image (3 credits)" },
      { command: "buy",            description: "Buy credits with Telegram Stars" },
    ])
    .then(() => console.log("[Bot] Commands registered with Telegram"))
    .catch((err) => console.error("[Bot] Failed to register commands:", err));

  // Launch with retry — handles 409 (another instance already polling) gracefully
  const launchBot = (attempt = 1): void => {
    bot
      .launch({ dropPendingUpdates: true })
      .then(() => console.log("[Bot] Telegram bot started"))
      .catch((err: Error & { response?: { error_code?: number } }) => {
        const is409 = err?.response?.error_code === 409 || err?.message?.includes("409");
        if (is409) {
          // Another instance (e.g. production deployment) already holds polling.
          // Back off and retry — production will eventually release or we'll take over.
          const delay = Math.min(30_000, attempt * 5_000);
          console.warn(`[Bot] 409 conflict — retrying in ${delay / 1000}s (attempt ${attempt})`);
          setTimeout(() => launchBot(attempt + 1), delay);
        } else {
          console.error("[Bot] Failed to start:", err);
        }
      });
  };
  launchBot();

  // ── Keep-alive health ping (every 4 minutes) ─────────────────────────────
  // Prevents Replit container from sleeping during active sessions
  const HEALTH_URL = `http://0.0.0.0:${process.env["PORT"] ?? 3000}/health`;
  setInterval(async () => {
    try {
      await fetch(HEALTH_URL);
      console.log("[KeepAlive] Health ping OK");
    } catch {
      // Silent — server may not be ready yet on first tick
    }
  }, 4 * 60 * 1000);

  // Daily tarot job — runs every hour, sends to eligible users once per 24h
  setInterval(runDailyTarotJob, 60 * 60 * 1000);
  setTimeout(runDailyTarotJob, 2 * 60 * 1000);

  process.once("SIGINT", () => bot.stop("SIGINT"));
  process.once("SIGTERM", () => bot.stop("SIGTERM"));
}
