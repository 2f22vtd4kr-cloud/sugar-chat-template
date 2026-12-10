import type { TarotCard } from "@workspace/tarot";
export function getCardLongRead(card: TarotCard, reversed = false): { symbolism: string; reflection: string; reading: string } {
 return {
  symbolism: card.symbolism,
  reflection: card.reflection,
  reading: reversed
   ? `${card.meaningReversed} Reversal changes the emphasis, not your agency. Treat it as an invitation to look again, not a verdict.`
   : `${card.meaningUpright} The image invites you to work with this theme consciously rather than wait for an outcome to arrive by itself.`,
 };
}
export const TAROT_SOURCE = "Tidewake Arcana — an original maritime tarot deck for reflection, perspective and self-discovery.";
