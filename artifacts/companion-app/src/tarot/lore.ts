import type { TarotCard } from "@workspace/tarot";
export function getCardLongRead(card: TarotCard, reversed = false): { symbolism: string; reflection: string; reading: string } {
  return { symbolism: card.symbolism, reflection: card.reflection, reading: reversed
    ? `${card.meaningReversed} Reversal changes the emphasis, not your agency. Treat it as an invitation to look again, never as a verdict.`
    : `${card.meaningUpright} Let the image become a prompt for conscious action rather than a fixed prediction.` };
}
export const TAROT_SOURCE = "Tidewake Arcana — an original maritime Major Arcana deck, with original interpretations for reflection rather than prediction.";
