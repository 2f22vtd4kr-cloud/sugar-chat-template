import { Router } from "express";
import { requireTelegramAuth } from "../middlewares/telegram-auth.js";
import { requireAdultTerms, CURRENT_TERMS_VERSION } from "../middlewares/adult-terms.js";
import { db, tarotReadingsTable, conversationsTable, usersTable, companionsTable } from "@workspace/db";
import { eq, and, desc, sql } from "drizzle-orm";
import { randomUUID } from "crypto";
import { drawCards, TAROT_TOPICS } from "../tarot/cards.js";

const router = Router();

router.use(requireTelegramAuth, requireAdultTerms);

// GET /api/tarot/topics
router.get("/topics", (_req, res) => {
  res.json(TAROT_TOPICS);
});

// POST /api/tarot/reading
router.post("/reading", async (req, res) => {
  const userId = req.dbUserId!;
  const { companionId, topic, spreadType = "three_card", birthDate } = (req.body ?? {}) as {
    companionId: string;
    topic: string;
    spreadType?: "three_card" | "five_card";
    birthDate?: string;
  };

  if (companionId !== "vivienne-sterling") { res.status(404).json({ error: "Companion not found" }); return; }

  if (typeof topic !== "string" || !TAROT_TOPICS.some((item) => item.id === topic)) {
    res.status(400).json({ error: "Choose a valid reading topic." });
    return;
  }
  if (spreadType !== "three_card" && spreadType !== "five_card") {
    res.status(400).json({ error: "Choose a three-card or five-card spread." });
    return;
  }
  if (birthDate !== undefined && (typeof birthDate !== "string" || !/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(birthDate) || Number.isNaN(Date.parse(birthDate)) || new Date(birthDate).toISOString().slice(0, 10) !== birthDate || new Date(birthDate) > new Date())) {
    res.status(400).json({ error: "Enter a valid birth date." });
    return;
  }
  const user = await db.select({ adultConfirmed: usersTable.adultConfirmed, termsVersion: usersTable.termsVersion, termsAcceptedAt: usersTable.termsAcceptedAt })
    .from(usersTable).where(eq(usersTable.id, userId)).limit(1).then((rows) => rows[0]);
  if (!user) { res.status(401).json({ error: "User account not found." }); return; }
  if (!user.adultConfirmed || user.termsVersion !== CURRENT_TERMS_VERSION || !user.termsAcceptedAt) { res.status(403).json({ error: "Confirm your age before requesting a reading." }); return; }

  const companion = await db
    .select()
    .from(companionsTable)
    .where(eq(companionsTable.id, companionId))
    .limit(1)
    .then((r) => r[0]);

  if (!companion) {
    res.status(404).json({ error: "Companion not found" });
    return;
  }

  if (birthDate) {
    await db.update(usersTable).set({ birthDate }).where(eq(usersTable.id, userId));
  }

  const cardCount = spreadType === "five_card" ? 5 : 3;
  const recentReadings = await db
    .select({ cards: tarotReadingsTable.cards })
    .from(tarotReadingsTable)
    .where(and(eq(tarotReadingsTable.userId, userId), eq(tarotReadingsTable.companionId, companionId)))
    .orderBy(desc(tarotReadingsTable.createdAt))
    .limit(10);
  const recentSpreads = new Set(recentReadings.map(({ cards }) => spreadSignature(cards)));
  let drawnCards = drawCards(cardCount);
  for (let attempt = 0; attempt < 12 && recentSpreads.has(spreadSignature(drawnCards)); attempt += 1) {
    drawnCards = drawCards(cardCount);
  }

  const topicInfo = TAROT_TOPICS.find((t) => t.id === topic);
  const topicLabel = topicInfo?.label ?? topic;

  const readingText = buildReadingNarrative(companion.name, topicLabel, drawnCards);

  const readingId = randomUUID();

  const affinityGain = spreadType === "five_card" ? 4 : 2;
  await db.transaction(async (tx) => {
    await tx.insert(tarotReadingsTable).values({
      id: readingId,
      userId,
      companionId,
      topic,
      spreadType,
      cards: drawnCards as any,
      readingText,
      affinityGain,
    });

    // Atomic increment avoids lost updates when two readings finish together.
    await tx.update(conversationsTable)
      .set({ affinity: sql`LEAST(${conversationsTable.affinity} + ${affinityGain}, 100)`, updatedAt: new Date() })
      .where(and(eq(conversationsTable.userId, userId), eq(conversationsTable.companionId, companionId)));
  });

  res.json({
    id: readingId,
    companionId,
    companionName: companion.name,
    topic,
    topicLabel,
    spreadType,
    cards: drawnCards,
    readingText,
    affinityGain,
    createdAt: new Date().toISOString(),
  });
});

// GET /api/tarot/history
router.get("/history", async (req, res) => {
  const userId = req.dbUserId!;
  const { companionId, limit = "10" } = req.query as { companionId?: string; limit?: string };
  const parsedLimit = Number(limit);
  if (!Number.isInteger(parsedLimit) || parsedLimit < 1) {
    res.status(400).json({ error: "Limit must be a positive integer." });
    return;
  }
  const safeLimit = Math.min(parsedLimit, 50);

  if (companionId && companionId !== "vivienne-sterling") { res.status(404).json({ error: "Companion not found" }); return; }
  const where = and(eq(tarotReadingsTable.userId, userId), eq(tarotReadingsTable.companionId, "vivienne-sterling"));

  const readings = await db
    .select()
    .from(tarotReadingsTable)
    .where(where)
    .orderBy(desc(tarotReadingsTable.createdAt))
    .limit(safeLimit);

  res.json(readings);
});

function spreadSignature(cards: unknown): string {
  let parsedCards = cards;
  if (typeof parsedCards === "string") {
    try { parsedCards = JSON.parse(parsedCards); } catch { return ""; }
  }
  if (!Array.isArray(parsedCards)) return "";
  return parsedCards
    .map((card: unknown) => typeof card === "object" && card !== null && "name" in card ? String(card.name) : "")
    .filter(Boolean)
    .sort()
    .join("|");
}

function buildReadingNarrative(
  companionName: string,
  topic: string,
  cards: Array<{ name: string; position: string; reversed: boolean; romanticFlavor: string; meaningUpright: string; meaningReversed: string }>
): string {
  const intro = `*${companionName} leans closer, fingers spreading the cards across velvet...*\n\n`;

  const cardReadings = cards.map((card) => {
    const meaning = card.reversed ? card.meaningReversed : card.meaningUpright;
    return `**${card.position} — ${card.name}${card.reversed ? " ᴿ" : ""}**\n${meaning} ${card.romanticFlavor}`;
  }).join("\n\n");

  const outro = `\n\n*The cards have spoken about your ${topic.toLowerCase()}. What they reveal is meant only for you.*`;

  return intro + cardReadings + outro;
}

export default router;
