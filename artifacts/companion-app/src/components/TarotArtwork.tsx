import type { TarotCard } from "@workspace/tarot";
import { cn } from "@/lib/utils";

type TarotArtworkProps = {
  card: TarotCard;
  deck?: "classic" | "modern";
  className?: string;
};

const suitFile: Record<NonNullable<TarotCard["suit"]>, string> = {
  cups: "cups",
  wands: "wands",
  swords: "swords",
  pentacles: "pents",
};

/** Rider–Waite–Smith (1909, public domain) scans, resized into /public/tarot/rws. */
export function tarotArtworkSrc(card: TarotCard) {
  const base = `${import.meta.env.BASE_URL}tarot/rws/`;
  if (card.arcana === "major") return `${base}major-${String(card.number ?? 0).padStart(2, "0")}.webp`;
  return `${base}${suitFile[card.suit ?? "cups"]}-${String(card.number ?? 1).padStart(2, "0")}.webp`;
}

export function TarotArtwork({ card, deck = "classic", className }: TarotArtworkProps) {
  return (
    <span className={cn("tarot-art", `tarot-art-${deck}`, className)}>
      <img src={tarotArtworkSrc(card)} alt={card.name} loading="lazy" decoding="async" draggable={false} />
      {deck === "modern" && <span className="tarot-art-afterglow" aria-hidden="true" />}
      <span className="tarot-art-sheen" aria-hidden="true" />
    </span>
  );
}
