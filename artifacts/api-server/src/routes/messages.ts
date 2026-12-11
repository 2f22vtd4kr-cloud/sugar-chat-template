import { Router } from "express";
import { requireTelegramAuth } from "../middlewares/telegram-auth.js";
import { requireAdultTerms } from "../middlewares/adult-terms.js";
import { db, messagesTable, conversationsTable } from "@workspace/db";
import { eq, and, desc } from "drizzle-orm";

const router = Router();
const ACTIVE_COMPANION_ID = "vivienne-sterling";
router.use(requireTelegramAuth, requireAdultTerms);

// GET /api/conversations/:companionId/messages
router.get("/:companionId/messages", async (req, res) => {
  const userId = req.dbUserId!;
  const companionId = String(req.params.companionId ?? "");
  if (companionId !== ACTIVE_COMPANION_ID) { res.status(404).json({ error: "Conversation not found" }); return; }

  const conversation = await db
    .select()
    .from(conversationsTable)
    .where(
      and(
        eq(conversationsTable.userId, userId),
        eq(conversationsTable.companionId, companionId)
      )
    )
    .limit(1)
    .then((rows) => rows[0]);

  if (!conversation) {
    res.json([]);
    return;
  }

  const messages = await db
    .select()
    .from(messagesTable)
    .where(eq(messagesTable.conversationId, conversation.id))
    .orderBy(desc(messagesTable.createdAt))
    .limit(50);

  res.json(
    messages.reverse().map((m) => ({
      id: m.id,
      conversationId: m.conversationId,
      sender: m.sender,
      type: m.type,
      content: m.content,
      mediaUrl: m.mediaUrl,
      createdAt: m.createdAt.toISOString(),
    }))
  );
});

export default router;
