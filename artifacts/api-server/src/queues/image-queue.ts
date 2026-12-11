import { db, messagesTable, conversationsTable, usersTable, ledgerEntriesTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";
import { randomUUID } from "crypto";
import axios from "axios";

export interface ImageJobData {
  conversationId: string;
  userId: string;
  companionId: string;
  companionName: string;
  prompt: string;
  ledgerEntryId: string;
  creditsCost?: number;
  telegramChatId?: number;
  botToken?: string;
}

/** Generate and persist one paid image. Failed jobs refund the exact charged amount once. */
export async function processImageJob(data: ImageJobData): Promise<{ msgId: string; imageUrl: string }> {
  const { conversationId, userId, companionName, prompt, telegramChatId, botToken, ledgerEntryId } = data;
  const creditsCost = Math.max(1, data.creditsCost ?? 8);
  const encodedPrompt = encodeURIComponent(`${companionName} companion: ${prompt}, anime style, detailed, beautiful`);
  const imageUrl = `https://image.pollinations.ai/prompt/${encodedPrompt}?width=512&height=512&nologo=true&seed=${Date.now()}`;

  const refundOnce = async () => {
    await db.transaction(async (tx) => {
      const inserted = await tx.insert(ledgerEntriesTable).values({
        id: randomUUID(),
        userId,
        amount: creditsCost,
        type: "IMAGE_REFUND",
        referenceId: `image-refund:${ledgerEntryId}`,
        description: "Automatic refund — image generation failed",
      }).onConflictDoNothing().returning({ id: ledgerEntriesTable.id });
      if (inserted.length) {
        await tx.update(usersTable)
          .set({ credits: sql`${usersTable.credits} + ${creditsCost}`, updatedAt: new Date() })
          .where(eq(usersTable.id, userId));
      }
    });
  };

  try {
    const response = await axios.get(imageUrl, { responseType: "arraybuffer", timeout: 45000 });
    const imageBuffer = Buffer.from(response.data as ArrayBuffer);
    const msgId = randomUUID();

    await db.insert(messagesTable).values({
      id: msgId,
      conversationId,
      sender: "companion",
      type: "image",
      content: "Here's a picture for you",
      mediaUrl: imageUrl,
    });

    await db.update(conversationsTable)
      .set({ updatedAt: new Date(), affinity: sql`LEAST(${conversationsTable.affinity} + 3, 100)` })
      .where(eq(conversationsTable.id, conversationId));

    if (telegramChatId && botToken) {
      try {
        const FormData = (await import("form-data")).default;
        const form = new FormData();
        form.append("chat_id", String(telegramChatId));
        form.append("photo", imageBuffer, { filename: "image.jpg", contentType: "image/jpeg" });
        await axios.post(`https://api.telegram.org/bot${botToken}/sendPhoto`, form, {
          headers: form.getHeaders(),
          timeout: 30000,
        });
      } catch (error) {
        console.error("[ImageWorker] Telegram sendPhoto failed:", error);
      }
    }

    return { msgId, imageUrl };
  } catch (error) {
    console.error("[ImageWorker] Image generation failed:", error);
    try {
      await refundOnce();
    } catch (refundError) {
      console.error("[ImageWorker] Refund failed:", refundError);
    }
    throw error;
  }
}
