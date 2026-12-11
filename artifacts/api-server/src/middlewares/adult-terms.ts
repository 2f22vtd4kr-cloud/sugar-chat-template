import type { Request, Response, NextFunction } from "express";
import { db, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { ensureDailyCredits } from "../lib/economy.js";

export const CURRENT_TERMS_VERSION = "2026-12-11";

export async function requireAdultTerms(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.dbUserId) {
      res.status(401).json({ error: "Authentication required." });
      return;
    }
    const user = await db.select({
      adultConfirmed: usersTable.adultConfirmed,
      termsVersion: usersTable.termsVersion,
      termsAcceptedAt: usersTable.termsAcceptedAt,
    }).from(usersTable).where(eq(usersTable.id, req.dbUserId)).limit(1).then((rows) => rows[0]);
    if (!user || !user.adultConfirmed || user.termsVersion !== CURRENT_TERMS_VERSION || !user.termsAcceptedAt) {
      res.status(403).json({ error: "Confirm that you are an adult and accept the current Terms and Acceptable Use Policy before continuing." });
      return;
    }
    await ensureDailyCredits(req.dbUserId);
    next();
  } catch (error) {
    next(error);
  }
}
