import type { TarotCard } from "@workspace/tarot";
import { cn } from "@/lib/utils";

type TarotArtworkProps = { card: TarotCard; className?: string };
const CARD_ASSETS: Record<string, string> = {
  "stowaway": "IMG_6270.webp", "lampwright": "IMG_6271.webp", "tide-reader": "IMG_6272.webp",
  "orchard-queen": "IMG_6273.webp", "harbor-master": "IMG_6274.webp", "bellkeeper": "IMG_6275.webp",
  "twin-lanterns": "IMG_6276.webp", "stormrunner": "IMG_6277.webp", "whale-singer": "IMG_6278.webp",
  "lighthouse-keeper": "IMG_6279.webp", "compass-rose": "IMG_6280.webp", "weigher-of-salt": "IMG_6281.webp",
  "drifting-diver": "IMG_6282.webp", "ebb-tide": "IMG_6283.webp", "rain-brewer": "IMG_6284.webp",
  "kraken": "IMG_6292.jpeg",\n  "broken-mast": "IMG_6286.webp", "north-star": "IMG_6287.webp", "fog-moon": "IMG_6288.webp",
  "dawn-gull": "IMG_6290.webp", "returning-fleet": "IMG_6291.webp", "far-shore": "IMG_6293.jpeg",
};
export function tarotArtworkSrc(card: TarotCard): string {
  const asset = CARD_ASSETS[card.slug];
  return asset ? `${import.meta.env.BASE_URL}tarot/tidewake/${asset}` : `${import.meta.env.BASE_URL}tarot/tidewake/missing-card.webp`;
}
export function tarotCardBackSrc(): string { return `${import.meta.env.BASE_URL}tarot/tidewake/card-back.png`; }
export function TarotArtwork({ card, className }: TarotArtworkProps) {
  return <span className={cn("tarot-art", className)}><img src={tarotArtworkSrc(card)} alt={`${card.name} original card art`} loading="lazy" decoding="async" draggable={false} /></span>;
}
