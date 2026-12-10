import type { TarotCard } from "@workspace/tarot";

export function getCardLongRead(card: TarotCard, reversed = false): { symbolism: string; reflection: string; reading: string } {
  return {
    symbolism: card.symbolism,
    reflection: card.reflection,
    reading: reversed
      ? `${card.meaningReversed} The reversed card changes the emphasis, not the dignity of the person asking. Treat it as a prompt to look again, not as a verdict.`
      : `${card.meaningUpright} The image invites you to work with this theme consciously rather than wait for an outcome to arrive by itself.`,
  };
}

export const TAROT_SOURCE = "The SUGAR Ten — an original illustrated deck and original reading text, created for reflection rather than prediction.";
