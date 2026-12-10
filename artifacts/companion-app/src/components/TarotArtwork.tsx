import type { TarotCard } from "@workspace/tarot";
import { cn } from "@/lib/utils";
type TarotArtworkProps = { card: TarotCard; className?: string };
export function tarotArtworkSrc(card: TarotCard): string {
  return `${import.meta.env.BASE_URL}tarot/tidewake/${card.image}`;
}
export function tarotCardBackSrc(): string {
  return `${import.meta.env.BASE_URL}tarot/tidewake/card-back.png`;
}
export function TarotArtwork({ card, className }: TarotArtworkProps) {
  return <span className={cn("tarot-art", className)}><img src={tarotArtworkSrc(card)} alt={`${card.name} card artwork`} loading="lazy" decoding="async" draggable={false} /></span>;
}
