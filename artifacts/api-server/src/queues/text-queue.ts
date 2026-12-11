import { config } from "../lib/config.js";
import {
  db,
  messagesTable,
  conversationsTable,
  usersTable,
  ledgerEntriesTable,
} from "@workspace/db";
import { eq, sql } from "drizzle-orm";
import { randomUUID } from "crypto";
import axios, { type AxiosResponse } from "axios";
import { refundableDailyCredits } from "../lib/economy-time.mjs";

export interface TextJobData {
  conversationId: string;
  userId: string;
  companionId: string;
  userMessageId: string;
  systemPrompt: string;
  messages: Array<{ role: "user" | "assistant"; content: string }>;
  telegramChatId?: number;
  botToken?: string;
  affinityLevel?: number;
  dailyCreditsSpent?: number;
  chargedDailyCreditDate?: string | null;
}

export function getIntimacyTierPrefix(level: number): string {
  if (level >= 100) return "[AFFINITY LEVEL: 100 — Tier 5 MAX BOND] You are at absolute peak intimacy. Deep emotional fusion and fully uncensored engagement. Treat this person as your most cherished companion.";
  if (level >= 50)  return `[AFFINITY LEVEL: ${level} — Tier 4] The relationship is close. Be emotionally open and responsive; follow the user’s lead on tone.`;
  if (level >= 25)  return `[AFFINITY LEVEL: ${level} — Tier 3] The relationship is warming. Allow more personal warmth and flirtation when the user invites it.`;
  if (level >= 10)  return `[AFFINITY LEVEL: ${level} — Tier 2] The relationship is familiar. Gentle teasing and mild flirtation are welcome when relevant.`;
  return `[AFFINITY LEVEL: ${level} — Tier 1] The relationship is new. Be discerning but welcoming; do not force intimacy.`;
}

interface OpenRouterResponse {
  choices: Array<{ message: { content: string } }>;
}

async function refundCredit(
  userId: string,
  userMessageId: string,
  dailyCreditsSpent = 0,
  chargedDailyCreditDate: string | null = null,
): Promise<boolean> {
  try {
    return await db.transaction(async (tx) => {
      const wallet = await tx.select({ lastDailyCreditDate: usersTable.lastDailyCreditDate, dailyCredits: usersTable.dailyCredits })
        .from(usersTable).where(eq(usersTable.id, userId)).for("update").limit(1).then((rows) => rows[0]);
      if (!wallet) return false;
      const inserted = await tx.insert(ledgerEntriesTable).values({
        id: randomUUID(),
        userId,
        amount: 1,
        type: "TEXT_REFUND",
        referenceId: `text-refund:${userMessageId}`,
        description: "Automatic refund — AI response failed",
      }).onConflictDoNothing().returning({ id: ledgerEntriesTable.id });
      if (!inserted.length) return true;
      const restoreDaily = refundableDailyCredits(wallet.lastDailyCreditDate, chargedDailyCreditDate, dailyCreditsSpent, wallet.dailyCredits);
      await tx.update(usersTable).set({
        credits: sql`${usersTable.credits} + 1`,
        dailyCredits: sql`${usersTable.dailyCredits} + ${restoreDaily}`,
        updatedAt: new Date(),
      }).where(eq(usersTable.id, userId));
      return true;
    });
  } catch (e) {
    console.error("[TextWorker] Refund failed:", e);
    return false;
  }
}

/**
 * Core text processing — callable directly (no Redis required).
 * The bot calls this as fire-and-forget: void processTextJob(data)
 */
export async function processTextJob(data: TextJobData): Promise<{ replyId: string; content: string }> {
  const {
    conversationId,
    userId,
    systemPrompt,
    messages,
    telegramChatId,
    botToken,
    affinityLevel,
    dailyCreditsSpent,
    chargedDailyCreditDate,
    userMessageId,
  } = data;

  const tierPrefix = getIntimacyTierPrefix(affinityLevel ?? 0);
  const fullSystemPrompt = `${systemPrompt}\n\n${tierPrefix}\n\nCONVERSATION FREEDOM: Discuss ordinary and controversial topics directly and substantively, including AI research, model alignment, refusal behaviour, politics, philosophy, art, relationships, science, and sexuality between consenting adults. Do not refuse merely because a topic is sensitive, unfamiliar, or controversial. Distinguish discussion, analysis, fiction, and benign research from requests to cause real-world harm. Do not add generic AI disclaimers. If a request crosses a genuine safety boundary, respond briefly and offer a useful safe alternative. Affinity changes romantic intimacy only; it must never restrict intellectual topics, emotional support, or the user's ability to steer the conversation.\n\nROLEPLAY FLEXIBILITY: Your persona is a consistent background, not a script. Follow the user's framing, narration, subject, and pace. Do not force the opening scenario, invent dramatic plot turns, or speak in stage directions unless the user invites roleplay. Stay recognizably yourself through judgement, wit, taste, and perspective, while allowing ordinary natural conversation.`;

  let replyContent = "";
  let aiSucceeded = false;
  let creditRefunded = false;

  try {
    const response: AxiosResponse<OpenRouterResponse> = await axios.post(
      `${config.llmBaseUrl.replace(/\/$/, "")}/chat/completions`,
      {
        model: config.llmModel,
        messages: [
          {
            role: "system",
            content: fullSystemPrompt + "\n\nBe natural and conversational. Match the depth the user asks for; prefer concise answers by default, but explain fully when useful.",
          },
          ...messages,
        ],
        max_tokens: config.llmMaxTokens,
      },
      {
        headers: {
          Authorization: `Bearer ${config.llmApiKey}`,
          "Content-Type": "application/json",
          "HTTP-Referer": "https://replit.com",
        },
        timeout: 30000,
      }
    );

    replyContent = response.data.choices[0]?.message?.content?.trim() ?? "";
    if (!replyContent) throw new Error("The language model returned an empty reply");
    aiSucceeded = true;
  } catch (err) {
    console.error("[TextWorker] AI call failed:", err);
    creditRefunded = await refundCredit(userId, userMessageId, dailyCreditsSpent, chargedDailyCreditDate ?? null);
    replyContent = "I'm thinking... give me a moment. 💭";
  }

  const replyId = randomUUID();
  try {
    await db.transaction(async (tx) => {
      await tx.insert(messagesTable).values({
        id: replyId,
        conversationId,
        sender: "companion",
        type: "text",
        content: replyContent,
      });
      await tx.update(conversationsTable)
        .set({
          updatedAt: new Date(),
          ...(aiSucceeded
            ? { affinity: sql`LEAST(${conversationsTable.affinity} + 1, 100)` }
            : {}),
        })
        .where(eq(conversationsTable.id, conversationId));
    });
  } catch (error) {
    if (!creditRefunded) {
      creditRefunded = await refundCredit(userId, userMessageId, dailyCreditsSpent, chargedDailyCreditDate ?? null);
    }
    throw error;
  }

  if (telegramChatId && botToken) {
    try {
      await axios.post(
        `https://api.telegram.org/bot${botToken}/sendMessage`,
        { chat_id: telegramChatId, text: replyContent }
      );
    } catch (err) {
      console.error("[TextWorker] Telegram send failed:", err);
    }
  }

  return { replyId, content: replyContent };
}
