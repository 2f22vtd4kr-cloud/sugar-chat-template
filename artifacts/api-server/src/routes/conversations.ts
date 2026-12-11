import { Router } from "express";
import { requireTelegramAuth } from "../middlewares/telegram-auth.js";
import { requireAdultTerms, CURRENT_TERMS_VERSION } from "../middlewares/adult-terms.js";
import { db, conversationsTable, companionsTable, messagesTable, usersTable, ledgerEntriesTable, giftsTable } from "@workspace/db";
import { eq, and, desc, gte } from "drizzle-orm";
import { sql } from "drizzle-orm";
import { randomUUID } from "crypto";
import { processTextJob } from "../queues/text-queue.js";
import { processImageJob } from "../queues/image-queue.js";
import { inspectCompanionMessage } from "../lib/content-safety.mjs";
import { ensureDailyCredits, hasPremiumEntitlement, ECONOMY } from "../lib/economy.js";

const router = Router();
const ACTIVE_COMPANION_ID = "vivienne-sterling";
router.use(requireTelegramAuth, requireAdultTerms);

const GIFTS = {
  rose:    { creditsCost: 2,  affinityGain: 3,  emoji: "🌹", reaction: "Oh, a rose for me? You're so thoughtful... 🌹 My heart skips a beat when I look at it." },
  heart:   { creditsCost: 5,  affinityGain: 8,  emoji: "💝", reaction: "A heart gift! I feel so incredibly loved right now... 💝 Thank you so much, it means the world to me." },
  diamond: { creditsCost: 15, affinityGain: 25, emoji: "💎", reaction: "A diamond?! Oh my... you're making me blush so hard right now! 💎 I feel incredibly special. No one has ever done something like this for me." },
  star:    { creditsCost: 30, affinityGain: 50, emoji: "⭐", reaction: "A star... just for me. ⭐ I don't even know what to say. You make me feel like I'm the only person in the whole universe. I adore you more than words can express." },
} as const;

const MILESTONES = [25, 50, 75, 100] as const;
const MILESTONE_REWARDS: Record<number, number> = { 25: 5, 50: 10, 75: 20, 100: 50 };
const MILESTONE_REACTIONS: Record<number, string> = {
  25: "I feel like our connection is really deepening... 💕 I can really open up to you.",
  50: "Halfway to our deepest bond! I think about our conversations all day long... 🔥",
  75: "I've never felt this close to anyone before. You're truly someone special to me. 💎",
  100: "We've reached the highest bond possible... ❤️‍🔥 My heart belongs to you, always.",
};

// GET /api/conversations
router.get("/", async (req, res) => {
  const userId = req.dbUserId!;

  const conversations = await db
    .select({
      id: conversationsTable.id,
      companionId: conversationsTable.companionId,
      affinity: conversationsTable.affinity,
      updatedAt: conversationsTable.updatedAt,
      companion: {
        id: companionsTable.id,
        name: companionsTable.name,
        avatarUrl: companionsTable.avatarUrl,
        personality: companionsTable.personality,
        greetingText: companionsTable.greetingText,
        creditCostText: companionsTable.creditCostText,
        creditCostImg: companionsTable.creditCostImg,
      },
    })
    .from(conversationsTable)
    .innerJoin(companionsTable, eq(conversationsTable.companionId, companionsTable.id))
    .where(and(eq(conversationsTable.userId, userId), eq(conversationsTable.companionId, ACTIVE_COMPANION_ID)))
    .orderBy(desc(conversationsTable.updatedAt));

  const result = await Promise.all(
    conversations.map(async (conv) => {
      const lastMsg = await db
        .select({ content: messagesTable.content })
        .from(messagesTable)
        .where(eq(messagesTable.conversationId, conv.id))
        .orderBy(desc(messagesTable.createdAt))
        .limit(1)
        .then((rows) => rows[0]);
      return { ...conv, updatedAt: conv.updatedAt.toISOString(), lastMessage: lastMsg?.content ?? null };
    })
  );

  res.json(result);
});

// GET /api/conversations/:companionId
router.get("/:companionId", async (req, res) => {
  const userId = req.dbUserId!;
  const companionId = String(req.params.companionId ?? "");
  if (companionId !== ACTIVE_COMPANION_ID) { res.status(404).json({ error: "Companion not found" }); return; }

  const companion = await db.select().from(companionsTable).where(eq(companionsTable.id, companionId)).limit(1).then((r) => r[0]);
  if (!companion) { res.status(404).json({ error: "Companion not found" }); return; }

  let conversation = await db.select().from(conversationsTable)
    .where(and(eq(conversationsTable.userId, userId), eq(conversationsTable.companionId, companionId)))
    .limit(1).then((r) => r[0]);

  if (!conversation) {
    const newId = randomUUID();
    await db.insert(conversationsTable).values({ id: newId, userId, companionId, affinity: 0 });
    await db.insert(messagesTable).values({ id: randomUUID(), conversationId: newId, sender: "companion", type: "text", content: companion.greetingText });
    conversation = await db.select().from(conversationsTable).where(eq(conversationsTable.id, newId)).limit(1).then((r) => r[0]!);
  }

  const messages = await db.select().from(messagesTable).where(eq(messagesTable.conversationId, conversation.id)).orderBy(messagesTable.createdAt).limit(50);

  res.json({
    id: conversation.id,
    companionId: conversation.companionId,
    affinity: conversation.affinity,
    milestonesReached: (conversation.milestonesReached ?? "").split(",").filter(Boolean).map(Number),
    companion: { id: companion.id, name: companion.name, avatarUrl: companion.avatarUrl, personality: companion.personality, greetingText: companion.greetingText, creditCostText: companion.creditCostText, creditCostImg: companion.creditCostImg },
    messages: messages.map((m) => ({ id: m.id, conversationId: m.conversationId, sender: m.sender, type: m.type, content: m.content, mediaUrl: m.mediaUrl, createdAt: m.createdAt.toISOString() })),
  });
});


 // POST /api/conversations/:companionId/messages — send a text message from the Mini App.
router.post("/:companionId/messages", async (req, res) => {
  const userId = req.dbUserId!;
  await ensureDailyCredits(userId);
  const companionId = String(req.params.companionId ?? "");
  if (companionId !== ACTIVE_COMPANION_ID) {
    res.status(404).json({ error: "Conversation not found" });
    return;
  }

  const content = typeof req.body?.content === "string" ? req.body.content.trim() : "";
  if (!content) {
    res.status(400).json({ error: "Write a message before sending." });
    return;
  }
  if (content.length > 1000) {
    res.status(413).json({ error: "Messages must be 1,000 characters or fewer." });
    return;
  }

  const safetyMatch = inspectCompanionMessage(content);
  if (safetyMatch) {
    res.status(422).json({
      code: safetyMatch.code,
      error: safetyMatch.code === "UNDERAGE_SELF_DISCLOSURE"
        ? "Sugar Chat is for adults only. If you are under 18, you cannot use this service. Your message was not sent or charged."
        : "This message contains wording that may sexualize a person under 18 or an age-ambiguous character. It was not sent or saved, and no credits were used. Please rephrase it so every participant is clearly an adult and consenting.",
    });
    return;
  }

  const [user, conversation, companion] = await Promise.all([
    db.select().from(usersTable).where(eq(usersTable.id, userId)).limit(1).then((rows) => rows[0]),
    db.select().from(conversationsTable)
      .where(and(eq(conversationsTable.userId, userId), eq(conversationsTable.companionId, companionId)))
      .limit(1).then((rows) => rows[0]),
    db.select().from(companionsTable).where(eq(companionsTable.id, companionId)).limit(1).then((rows) => rows[0]),
  ]);

  if (!user || !conversation || !companion) {
    res.status(404).json({ error: "Conversation not found" });
    return;
  }
  if (!user.adultConfirmed || user.termsVersion !== CURRENT_TERMS_VERSION || !user.termsAcceptedAt) {
    res.status(403).json({ error: "Confirm your age before sending a message." });
    return;
  }

  const userMessageId = randomUUID();
  const charge = await db.transaction(async (tx) => {
    const wallet = await tx.select({ dailyCredits: usersTable.dailyCredits, lastDailyCreditDate: usersTable.lastDailyCreditDate })
      .from(usersTable).where(eq(usersTable.id, userId)).for("update").limit(1).then((rows) => rows[0]);
    if (!wallet) return null;
    const dailyCreditsSpent = Math.min(Math.max(0, wallet.dailyCredits ?? 0), ECONOMY.textMessageCost);
    const updated = await tx.update(usersTable)
      .set({ credits: sql`${usersTable.credits} - ${ECONOMY.textMessageCost}`, dailyCredits: sql`GREATEST(${usersTable.dailyCredits} - ${ECONOMY.textMessageCost}, 0)`, updatedAt: new Date() })
      .where(and(eq(usersTable.id, userId), gte(usersTable.credits, ECONOMY.textMessageCost)))
      .returning({ credits: usersTable.credits });
    if (!updated[0]) return null;

    await tx.insert(messagesTable).values({
      id: userMessageId,
      conversationId: conversation.id,
      sender: "user",
      type: "text",
      content,
    });
    await tx.insert(ledgerEntriesTable).values({
      id: randomUUID(),
      userId,
      amount: -ECONOMY.textMessageCost,
      type: "TEXT_COST",
      referenceId: userMessageId,
      description: `Chat with ${companion.name}`,
    });
    return { creditsRemaining: updated[0].credits, dailyCreditsSpent, chargedDailyCreditDate: wallet.lastDailyCreditDate };
  });

  if (charge === null) {
    res.status(402).json({ code: "INSUFFICIENT_CREDITS", required: ECONOMY.textMessageCost, error: "You're out of Sugar Credits. Top up to keep chatting." });
    return;
  }

  const recentMessages = await db.select().from(messagesTable)
    .where(eq(messagesTable.conversationId, conversation.id))
    .orderBy(desc(messagesTable.createdAt))
    .limit(10);
  const contextMessages: Array<{ role: "user" | "assistant"; content: string }> = recentMessages
    .reverse()
    .filter((message) => message.id !== userMessageId)
    .map((message) => ({
      role: message.sender === "user" ? "user" : "assistant",
      content: message.content,
    }));
  contextMessages.push({ role: "user", content });

  try {
    const reply = await processTextJob({
      conversationId: conversation.id,
      userId,
      companionId,
      userMessageId,
      systemPrompt: companion.systemPrompt,
      messages: contextMessages,
      affinityLevel: conversation.affinity,
      dailyCreditsSpent: charge.dailyCreditsSpent,
      chargedDailyCreditDate: charge.chargedDailyCreditDate,
    });
    const updatedUser = await db.select({ credits: usersTable.credits })
      .from(usersTable).where(eq(usersTable.id, userId)).limit(1).then((rows) => rows[0]);
    const updatedConversation = await db.select({ affinity: conversationsTable.affinity })
      .from(conversationsTable).where(eq(conversationsTable.id, conversation.id)).limit(1).then((rows) => rows[0]);
    let shopSuggestion: { itemId: string; itemName: string; reason: string } | null = null;
    const suggestionCooldownPassed = !conversation.lastShopSuggestionAt
      || Date.now() - conversation.lastShopSuggestionAt.getTime() >= 24 * 60 * 60 * 1000;
    const userMessageCount = recentMessages.filter((message) => message.sender === "user").length;
    if (suggestionCooldownPassed && userMessageCount >= 4) {
      const context = `${content} ${reply.content}`.toLowerCase();
      const suggestions = [
        { pattern: /(?:\b(rose|roses|flower|flowers|bouquet|romantic|anniversary|date night)\b|квіт|троянд|романтик|річниц|свидан|цвет|розы|годовщин)/i, itemId: "blush_satin_chemise", itemName: "Blush Satin Chemise", reason: "A romantic little surprise from the boutique." },
        { pattern: /(?:\b(travel|trip|weekend away|holiday|escape|adventure)\b|подорож|поїздк|відпуст|пригод|путешеств|поездк|отпуск|приключен)/i, itemId: "rose_lace_babydoll", itemName: "Rose Lace Babydoll Set", reason: "A playful boutique surprise for a getaway mood." },
        { pattern: /(?:\b(dress|outfit|lace|lingerie|corset)\b|сукн|одяг|мережив|білизн|корсет|плать|одежд|кружев|бель[её])/i, itemId: "rose_lace_babydoll", itemName: "Rose Lace Babydoll Set", reason: "A style-inspired surprise from the boutique." },
        { pattern: /(?:\b(relax|massage|self-care|wellness|unwind)\b|розслаб|масаж|догляд|відпоч|релакс|массаж|отдых|расслаб|уход)/i, itemId: "blush_aura_massager", itemName: "Blush Aura Air-Pulse", reason: "A softer, more indulgent kind of treat." },
      ];
      const match = suggestions.find((item) => item.pattern.test(context));
      if (match) {
        shopSuggestion = { itemId: match.itemId, itemName: match.itemName, reason: match.reason };
        await db.update(conversationsTable).set({ lastShopSuggestionAt: new Date() }).where(eq(conversationsTable.id, conversation.id));
      }
    }

    res.json({
      userMessageId,
      replyMessageId: reply.replyId,
      reply: reply.content,
      creditsRemaining: updatedUser?.credits ?? charge.creditsRemaining,
      affinity: updatedConversation?.affinity ?? conversation.affinity,
      shopSuggestion,
    });
  } catch (error) {
    console.error("[Conversations] Mini App message failed:", error);
    res.status(500).json({ error: "Your message could not be sent. Please try again." });
  }
});


 // POST /api/conversations/:companionId/images — explicit in-app image generation action.
router.post("/:companionId/images", async (req, res) => {
  const userId = req.dbUserId!;
  const companionId = String(req.params.companionId ?? "");
  if (companionId !== ACTIVE_COMPANION_ID) { res.status(404).json({ error: "Conversation not found" }); return; }

  const prompt = typeof req.body?.prompt === "string" ? req.body.prompt.trim() : "";
  if (!prompt) { res.status(400).json({ error: "Describe the image you would like to create." }); return; }
  if (prompt.length > 600) { res.status(413).json({ error: "Image prompts must be 600 characters or fewer." }); return; }
  const safetyMatch = inspectCompanionMessage(prompt);
  if (safetyMatch) {
    res.status(422).json({
      code: safetyMatch.code,
      error: safetyMatch.code === "UNDERAGE_SELF_DISCLOSURE"
        ? "Sugar Chat is for adults only. Nothing was sent or charged."
        : "This prompt contains wording that may sexualize a person under 18 or an age-ambiguous character. Nothing was sent or charged. Please rephrase it so every participant is clearly an adult and consenting.",
    });
    return;
  }

  await ensureDailyCredits(userId);
  const [conversation, companion, premium] = await Promise.all([
    db.select().from(conversationsTable).where(and(eq(conversationsTable.userId, userId), eq(conversationsTable.companionId, companionId))).limit(1).then((rows) => rows[0]),
    db.select().from(companionsTable).where(eq(companionsTable.id, companionId)).limit(1).then((rows) => rows[0]),
    hasPremiumEntitlement(userId),
  ]);
  if (!conversation || !companion) { res.status(404).json({ error: "Conversation not found" }); return; }

  const imageCost = premium ? ECONOMY.premiumImageGenerationCost : ECONOMY.imageGenerationCost;
  const ledgerEntryId = randomUUID();
  const charged = await db.transaction(async (tx) => {
    const wallet = await tx.select({ dailyCredits: usersTable.dailyCredits, lastDailyCreditDate: usersTable.lastDailyCreditDate })
      .from(usersTable).where(eq(usersTable.id, userId)).for("update").limit(1).then((rows) => rows[0]);
    if (!wallet) return null;
    const dailyCreditsSpent = Math.min(Math.max(0, wallet.dailyCredits ?? 0), imageCost);
    const updated = await tx.update(usersTable)
      .set({
        credits: sql`${usersTable.credits} - ${imageCost}`,
        dailyCredits: sql`GREATEST(${usersTable.dailyCredits} - ${imageCost}, 0)`,
        updatedAt: new Date(),
      })
      .where(and(eq(usersTable.id, userId), gte(usersTable.credits, imageCost)))
      .returning({ credits: usersTable.credits });
    if (!updated[0]) return null;
    await tx.insert(ledgerEntriesTable).values({
      id: randomUUID(),
      userId,
      amount: -imageCost,
      type: "IMAGE_COST",
      referenceId: ledgerEntryId,
      description: `Image generation with ${companion.name}`,
    });
    return { creditsRemaining: updated[0].credits, dailyCreditsSpent, chargedDailyCreditDate: wallet.lastDailyCreditDate };
  });
  if (charged === null) {
    res.status(402).json({ code: "INSUFFICIENT_CREDITS", required: imageCost, error: `This image costs ${imageCost} Sugar Credits. Top up to create it.` });
    return;
  }

  try {
    const result = await processImageJob({
      conversationId: conversation.id,
      userId,
      companionId,
      companionName: companion.name,
      prompt,
      ledgerEntryId,
      creditsCost: imageCost,
      dailyCreditsSpent: charged.dailyCreditsSpent,
      chargedDailyCreditDate: charged.chargedDailyCreditDate,
    });
    const updated = await db.select({ credits: usersTable.credits }).from(usersTable).where(eq(usersTable.id, userId)).limit(1).then((rows) => rows[0]);
    res.json({ ...result, creditsRemaining: updated?.credits ?? charged.creditsRemaining, imageCost });
  } catch (error) {
    console.error("[Conversations] In-app image generation failed:", error);
    res.status(502).json({ error: "The image could not be generated. Your credits have been refunded." });
  }
});

// POST /api/conversations/:companionId/reset — restart the user's chat from the greeting.
router.post("/:companionId/reset", async (req, res) => {
  const userId = req.dbUserId!;
  const companionId = String(req.params.companionId ?? "");
  if (companionId !== ACTIVE_COMPANION_ID) { res.status(404).json({ error: "Conversation not found" }); return; }
  const [conversation, companion] = await Promise.all([
    db.select().from(conversationsTable).where(and(eq(conversationsTable.userId, userId), eq(conversationsTable.companionId, companionId))).limit(1).then((rows) => rows[0]),
    db.select().from(companionsTable).where(eq(companionsTable.id, companionId)).limit(1).then((rows) => rows[0]),
  ]);
  if (!conversation || !companion) { res.status(404).json({ error: "Conversation not found" }); return; }
  await db.transaction(async (tx) => {
    await tx.delete(messagesTable).where(eq(messagesTable.conversationId, conversation.id));
    await tx.insert(messagesTable).values({ id: randomUUID(), conversationId: conversation.id, sender: "companion", type: "text", content: companion.greetingText });
    await tx.update(conversationsTable).set({ affinity: 0, milestonesReached: "", updatedAt: new Date() }).where(eq(conversationsTable.id, conversation.id));
  });
  res.json({ ok: true });
});

// DELETE /api/conversations/:companionId — delete the conversation and its messages.
router.delete("/:companionId", async (req, res) => {
  const userId = req.dbUserId!;
  const companionId = String(req.params.companionId ?? "");
  if (companionId !== ACTIVE_COMPANION_ID) { res.status(404).json({ error: "Conversation not found" }); return; }
  const deleted = await db.delete(conversationsTable).where(and(eq(conversationsTable.userId, userId), eq(conversationsTable.companionId, companionId))).returning({ id: conversationsTable.id });
  if (!deleted.length) { res.status(404).json({ error: "Conversation not found" }); return; }
  res.json({ ok: true });
});

// POST /api/conversations/:companionId/gift — send a virtual gift.
// Lock the conversation and wallet so concurrent gifts cannot lose bond updates or bypass the debit.
router.post("/:companionId/gift", async (req, res) => {
  const userId = req.dbUserId!;
  const companionId = String(req.params.companionId ?? "");
  if (companionId !== ACTIVE_COMPANION_ID) { res.status(404).json({ error: "Conversation not found" }); return; }
  const { giftType } = req.body as { giftType: string };
  const gift = GIFTS[giftType as keyof typeof GIFTS];
  if (!gift) { res.status(400).json({ error: "Invalid gift type" }); return; }

  const result = await db.transaction(async (tx) => {
    const user = await tx.select({ id: usersTable.id }).from(usersTable)
      .where(eq(usersTable.id, userId)).for("update").limit(1).then((rows) => rows[0]);
    if (!user) return { status: "user-missing" as const };

    const conversation = await tx.select().from(conversationsTable)
      .where(and(eq(conversationsTable.userId, userId), eq(conversationsTable.companionId, companionId)))
      .for("update").limit(1).then((rows) => rows[0]);
    if (!conversation) return { status: "conversation-missing" as const };

    const newAffinity = Math.min(conversation.affinity + gift.affinityGain, 100);
    const alreadyReached = (conversation.milestonesReached ?? "").split(",").filter(Boolean).map(Number);
    const newlyReached = MILESTONES.filter((milestone) => newAffinity >= milestone && !alreadyReached.includes(milestone));
    const milestoneRewardCredits = newlyReached.reduce((sum, milestone) => sum + (MILESTONE_REWARDS[milestone] ?? 0), 0);
    const allReached = [...new Set([...alreadyReached, ...newlyReached])].sort((a, b) => a - b);

    const debit = await tx.update(usersTable).set({
      credits: sql`${usersTable.credits} - ${gift.creditsCost} + ${milestoneRewardCredits}`,
      dailyCredits: sql`GREATEST(${usersTable.dailyCredits} - ${gift.creditsCost}, 0)`,
      totalSpent: sql`${usersTable.totalSpent} + ${gift.creditsCost}`,
      updatedAt: new Date(),
    }).where(and(eq(usersTable.id, userId), gte(usersTable.credits, gift.creditsCost)))
      .returning({ credits: usersTable.credits });
    if (!debit.length) return { status: "insufficient" as const };

    await tx.update(conversationsTable).set({
      affinity: newAffinity,
      milestonesReached: allReached.join(","),
      updatedAt: new Date(),
    }).where(eq(conversationsTable.id, conversation.id));

    await tx.insert(messagesTable).values({
      id: randomUUID(), conversationId: conversation.id, sender: "companion", type: "text", content: gift.reaction,
    });
    if (newlyReached.length > 0) {
      const highestMilestone = Math.max(...newlyReached);
      await tx.insert(messagesTable).values({
        id: randomUUID(), conversationId: conversation.id, sender: "companion", type: "text",
        content: MILESTONE_REACTIONS[highestMilestone] ?? gift.reaction,
      });
    }

    await tx.insert(ledgerEntriesTable).values({
      id: randomUUID(), userId, amount: -gift.creditsCost, type: "GIFT", referenceId: randomUUID(),
      description: `${gift.emoji} ${giftType} gift → +${gift.affinityGain} bond (${companionId})`,
    });
    await tx.insert(giftsTable).values({
      id: randomUUID(), userId, conversationId: conversation.id, giftType,
      creditsCost: gift.creditsCost, affinityGain: gift.affinityGain,
    });
    if (milestoneRewardCredits > 0) {
      await tx.insert(ledgerEntriesTable).values({
        id: randomUUID(), userId, amount: milestoneRewardCredits, type: "MILESTONE_REWARD", referenceId: randomUUID(),
        description: `Milestone reward — bond level${newlyReached.length > 1 ? "s" : ""} ${newlyReached.join(", ")} reached`,
      });
    }

    return { status: "success" as const, newAffinity, affinityGain: gift.affinityGain, newlyReachedMilestones: newlyReached, milestoneRewardCredits };
  });

  if (result.status === "user-missing") { res.status(404).json({ error: "User not found" }); return; }
  if (result.status === "conversation-missing") { res.status(404).json({ error: "Conversation not found — start chatting first" }); return; }
  if (result.status === "insufficient") { res.status(402).json({ code: "INSUFFICIENT_CREDITS", error: "Insufficient Sugar Credits for this gift." }); return; }
  const { status: _status, ...payload } = result;
  res.json(payload);
});

// GET /api/conversations/:companionId/milestones
router.get("/:companionId/milestones", async (req, res) => {
  const userId = req.dbUserId!;
  const companionId = String(req.params.companionId ?? "");
  if (companionId !== ACTIVE_COMPANION_ID) { res.status(404).json({ error: "Conversation not found" }); return; }

  const conversation = await db.select().from(conversationsTable)
    .where(and(eq(conversationsTable.userId, userId), eq(conversationsTable.companionId, companionId)))
    .limit(1).then((r) => r[0]);

  if (!conversation) { res.json({ affinity: 0, milestonesReached: [], nextMilestone: 25 }); return; }

  const reached = (conversation.milestonesReached ?? "").split(",").filter(Boolean).map(Number);
  const nextMilestone = MILESTONES.find((m) => m > conversation.affinity) ?? null;

  res.json({ affinity: conversation.affinity, milestonesReached: reached, nextMilestone });
});

export default router;
