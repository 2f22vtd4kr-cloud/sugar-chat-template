import type { ReactNode } from "react";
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

/** Generated preview cards take precedence; all other classic cards retain the public-domain RWS scans. */
const generatedTarotCards: Record<string, string> = {
  "classic:The Star": "classic-the-star.png",
  "classic:The Hermit": "classic-the-hermit.png",
  "classic:The Magician": "classic-the-magician.png",
  "modern:The Moon": "modern-the-moon.png",
  "modern:The Lovers": "modern-the-lovers.png",
  "modern:The Tower": "modern-the-tower.png",
};

export function generatedTarotArtworkSrc(card: TarotCard, deck: "classic" | "modern") {
  const file = generatedTarotCards[`${deck}:${card.name}`];
  return file ? `${import.meta.env.BASE_URL}tarot/generated/${file}` : undefined;
}

export function tarotCardBackSrc(deck: "classic" | "modern") {
  return `${import.meta.env.BASE_URL}tarot/generated/${deck}-card-back.png`;
}

/** Rider–Waite–Smith (1909, public domain) scans, resized into /public/tarot/rws. */
export function tarotArtworkSrc(card: TarotCard) {
  const base = `${import.meta.env.BASE_URL}tarot/rws/`;
  if (card.arcana === "major") return `${base}major-${String(card.number ?? 0).padStart(2, "0")}.webp`;
  return `${base}${suitFile[card.suit ?? "cups"]}-${String(card.number ?? 1).padStart(2, "0")}.webp`;
}

const palettes = [
  ["#ff5c83", "#ffb36a", "#5a234f"],
  ["#b58aff", "#ff79b9", "#342451"],
  ["#69d8d0", "#8aa8ff", "#173f52"],
  ["#ffb45f", "#ffe18a", "#6b3b35"],
  ["#ec75a8", "#9b83ff", "#4a2859"],
  ["#7ed6b0", "#f5bd7a", "#234d48"],
];

function seedOf(value: string) {
  return Array.from(value).reduce((seed, char) => (seed * 31 + char.charCodeAt(0)) >>> 0, 17);
}

function Glyph({ kind, color }: { kind: string; color: string }) {
  const stroke = { fill: "none", stroke: color, strokeWidth: 3, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  switch (kind) {
    case "cup": return <g {...stroke}><path d="M-25 -22 H25 L19 4 Q0 25 -19 4 Z"/><path d="M0 12 V35 M-15 37 H15"/></g>;
    case "wand": return <g {...stroke}><path d="M-4 38 L5 -38"/><path d="M0 -19 Q-30 -42 -31 -16 Q-11 -7 0 -19 Q25 -43 31 -18 Q17 -3 0 -19"/><path d="M-2 5 Q-23 -8 -27 10 Q-12 22 -2 5 Q17 -10 26 9 Q13 24 -2 5"/></g>;
    case "sword": return <g {...stroke}><path d="M0 -43 L13 12 L0 25 L-13 12 Z"/><path d="M-25 13 H25 M0 25 V42 M-9 42 H9"/></g>;
    case "pentacle": return <g {...stroke}><circle r="34"/><path d="M0 -30 L7 -8 L30 -8 L12 6 L19 28 L0 14 L-19 28 L-12 6 L-30 -8 L-7 -8 Z"/></g>;
    case "sun": return <g {...stroke}><circle r="20"/>{Array.from({length:12},(_,i)=><path key={i} d="M0 -30 V-44" transform={`rotate(${i*30})`}/>)}</g>;
    case "moon": return <g {...stroke}><path d="M16 -34 A35 35 0 1 0 31 22 A28 28 0 0 1 16 -34 Z"/><circle cx="-20" cy="-24" r="3" fill={color}/></g>;
    case "rings": return <g {...stroke}><circle cx="-16" cy="0" r="25"/><circle cx="16" cy="0" r="25"/><path d="M0 -42 L7 -30 L0 -18 L-7 -30 Z" fill={color} stroke="none"/></g>;
    case "flower": return <g {...stroke}>{Array.from({length:8},(_,i)=><ellipse key={i} cx="0" cy="-23" rx="10" ry="22" transform={`rotate(${i*45})`}/>)}<circle r="9" fill={color}/></g>;
    case "key": return <g {...stroke}><circle cx="-14" cy="-10" r="17"/><path d="M0 2 L32 34 M19 21 L29 11 M27 29 L37 19"/></g>;
    case "wheel": return <g {...stroke}><circle r="36"/><circle r="8"/>{Array.from({length:8},(_,i)=><path key={i} d="M0 -8 V-36" transform={`rotate(${i*45})`}/>)}</g>;
    case "scales": return <g {...stroke}><path d="M0 -38 V36 M-22 36 H22 M-34 -23 H34 M-25 -23 L-38 5 H-12 Z M25 -23 L12 5 H38 Z"/></g>;
    case "lantern": return <g {...stroke}><path d="M-19 -27 H19 L25 23 H-25 Z M-12 -27 Q-12 -43 0 -43 Q12 -43 12 -27 M-12 23 L-18 37 H18 L12 23 Z"/><path d="M0 -13 Q-12 0 0 13 Q12 0 0 -13 Z" fill={color}/></g>;
    case "tower": return <g {...stroke}><path d="M-23 39 V-12 H23 V39 M-29 -12 H29 L0 -38 Z M-8 -2 L-1 8 L-9 18 L3 25 L-2 39"/></g>;
    case "star": return <g {...stroke}><path d="M0 -43 L9 -10 L42 0 L9 10 L0 43 L-9 10 L-42 0 L-9 -10 Z"/><circle r="6" fill={color}/></g>;
    case "mask": return <g {...stroke}><path d="M-34 -24 Q0 -42 34 -24 L28 18 Q0 45 -28 18 Z"/><path d="M-24 -7 Q-13 -17 -3 -7 M3 -7 Q13 -17 24 -7 M-9 19 Q0 25 9 19"/></g>;
    case "path": return <g {...stroke}><path d="M-34 40 Q-20 6 0 -5 Q20 -16 34 -42"/><path d="M19 -42 H34 V-27"/></g>;
    default: return <g {...stroke}><circle r="30"/><path d="M-20 0 Q0 -30 20 0 Q0 30 -20 0 Z"/><circle r="5" fill={color}/></g>;
  }
}

const majorGlyph: Record<string, string> = {
  "The Fool":"path","The Magician":"star","The High Priestess":"moon","The Empress":"flower","The Emperor":"wheel",
  "The Hierophant":"key","The Lovers":"rings","The Chariot":"path","Strength":"mask","The Hermit":"lantern",
  "Wheel of Fortune":"wheel","Justice":"scales","The Hanged Man":"star","Death":"moon","Temperance":"cup",
  "The Devil":"mask","The Tower":"tower","The Star":"star","The Moon":"moon","The Sun":"sun","Judgement":"key","The World":"rings",
};

function ModernTarotArt({ card }: { card: TarotCard }) {
  const seed = seedOf(card.name);
  const palette = palettes[seed % palettes.length];
  const [a,b,deep] = palette;
  const id = `tarot-${card.name.toLowerCase().replace(/[^a-z0-9]+/g,"-")}`;
  const isMajor = card.arcana === "major";
  const suit = card.suit ?? "cups";
  const glyph = isMajor ? (majorGlyph[card.name] ?? "star") : suit === "cups" ? "cup" : suit === "wands" ? "wand" : suit === "swords" ? "sword" : "pentacle";
  const number = card.number ?? 1;
  const count = isMajor ? 1 : number <= 10 ? number : 4;
  const orbit = Array.from({length:count},(_,i)=>{
    const angle = (Math.PI*2*i/count) - Math.PI/2 + (seed%19)/50;
    const radius = count <= 3 ? 0 : count <= 6 ? 45 : 60;
    return {x:140+Math.cos(angle)*radius,y:166+Math.sin(angle)*radius};
  });
  const smallGlyph: Record<string, ReactNode> = {
    cups:<path d="M-10 -9 H10 L7 2 Q0 10 -7 2 Z M0 5 V13 M-6 13 H6"/>,
    wands:<path d="M-2 13 L2 -13 M-2 -4 Q-14 -17 -13 -5 Q-5 0 -2 -4 Q9 -17 13 -5 Q7 2 -2 -4"/>,
    swords:<path d="M0 -15 L5 6 L0 11 L-5 6 Z M-10 6 H10 M0 11 V16"/>,
    pentacles:<><circle r="12"/><path d="M0 -10 L3 -3 L10 -3 L4 2 L6 9 L0 5 L-6 9 L-4 2 L-10 -3 L-3 -3 Z"/></>,
  };

  return (
    <svg className="tarot-art-svg" viewBox="0 0 280 390" role="img" aria-label={`${card.name}, Afterglow deck`} preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id={`${id}-bg`} x1="0" y1="0" x2="1" y2="1"><stop stopColor={deep}/><stop offset=".55" stopColor="#171321"/><stop offset="1" stopColor={a}/></linearGradient>
        <radialGradient id={`${id}-halo`}><stop stopColor={b} stopOpacity=".9"/><stop offset=".55" stopColor={a} stopOpacity=".28"/><stop offset="1" stopColor={deep} stopOpacity="0"/></radialGradient>
        <linearGradient id={`${id}-foil`} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#fff" stopOpacity=".8"/><stop offset=".5" stopColor={b}/><stop offset="1" stopColor={a}/></linearGradient>
        <filter id={`${id}-glow`}><feGaussianBlur stdDeviation="8"/></filter>
      </defs>
      <rect width="280" height="390" rx="16" fill={`url(#${id}-bg)`}/>
      <rect x="9" y="9" width="262" height="372" rx="12" fill="none" stroke={b} strokeOpacity=".7"/>
      <rect x="15" y="15" width="250" height="360" rx="9" fill="none" stroke="#fff" strokeOpacity=".12"/>
      <circle cx="140" cy="166" r="108" fill={`url(#${id}-halo)`} opacity=".75"/>
      <circle cx="140" cy="166" r={74+(seed%23)} fill="none" stroke={a} strokeOpacity=".34" strokeDasharray={`${5+seed%9} 8`}/>
      <circle cx="140" cy="166" r="54" fill="none" stroke={b} strokeOpacity=".4"/>
      {Array.from({length:18},(_,i)=><path key={i} d="M140 30 V42" stroke="#fff" strokeOpacity=".2" transform={`rotate(${i*20} 140 166)`}/>)}
      {orbit.map((point,i)=><g key={i} transform={`translate(${point.x} ${point.y}) scale(.72)`} stroke={`url(#${id}-foil)`} strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">{smallGlyph[suit]}</g>)}
      <g transform={`translate(140 166) scale(${isMajor?1.18:.86})`} stroke={`url(#${id}-foil)`} strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" filter={`url(#${id}-glow)`} opacity=".42"><Glyph kind={glyph} color={b}/></g>
      <g transform={`translate(140 166) scale(${isMajor?1.18:.86})`}><Glyph kind={glyph} color={b}/></g>
      <path d={`M35 286 Q140 ${252 + (seed % 28)} 245 286`} fill="none" stroke={a} strokeOpacity=".6" strokeWidth="1.4"/>
      <circle cx="140" cy="286" r="3" fill={b}/>
      <text x="140" y="322" textAnchor="middle" fill="#fff" fontSize="9" letterSpacing="3" opacity=".62">{isMajor ? "MAJOR ARCANA" : suit.toUpperCase()}</text>
      <text x="140" y="348" textAnchor="middle" fill="#fff" fontSize="14" fontFamily="Georgia,serif" letterSpacing=".6">{card.name.toUpperCase()}</text>
      <text x="140" y="365" textAnchor="middle" fill={b} fontSize="7" letterSpacing="2" opacity=".8">AFTERGLOW · {String(number).padStart(2,"0")}</text>
    </svg>
  );
}

export function TarotArtwork({ card, deck = "classic", className }: TarotArtworkProps) {
  const generatedSrc = generatedTarotArtworkSrc(card, deck);
  return (
    <span className={cn("tarot-art", `tarot-art-${deck}`, className)}>
      {generatedSrc ? (
        <img src={generatedSrc} alt={card.name} loading="lazy" decoding="async" draggable={false} />
      ) : deck === "classic" ? (
        <img src={tarotArtworkSrc(card)} alt={card.name} loading="lazy" decoding="async" draggable={false} />
      ) : (
        <ModernTarotArt card={card} />
      )}
      <span className="tarot-art-sheen" aria-hidden="true" />
    </span>
  );
}
