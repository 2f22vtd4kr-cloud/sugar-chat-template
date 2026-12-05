import { useId } from "react";
import type { TarotCard } from "@workspace/tarot";

type TarotArtworkProps = {
  card: TarotCard;
  deck?: "classic" | "modern";
  className?: string;
};

const majorSymbols: Record<string, string> = {
  "The Fool": "open road", "The Magician": "wand", "The High Priestess": "veil", "The Empress": "wild garden",
  "The Emperor": "seat of power", "The Hierophant": "temple", "The Lovers": "two hearts", "The Chariot": "chariot",
  Strength: "lion", "The Hermit": "lantern", "Wheel of Fortune": "wheel", Justice: "balanced scales",
  "The Hanged Man": "suspension", Death: "moth", Temperance: "two vessels", "The Devil": "shadow",
  "The Tower": "lightning", "The Star": "star vessel", "The Moon": "moonlit path", "The Sun": "sunflower",
  Judgement: "wings", "The World": "wreath",
};

const palettes = {
  cups: ["#ec79a6", "#a84074", "#f1cce0"],
  wands: ["#f15f78", "#922e55", "#f5bec4"],
  swords: ["#92c6dc", "#4e7192", "#d7ecf1"],
  pentacles: ["#bc8de2", "#6f4b99", "#e2c9ef"],
  major: ["#d66caa", "#744b93", "#edc8e5"],
} as const;

function hashName(value: string) {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) hash = Math.imul(hash ^ value.charCodeAt(index), 16777619);
  return hash >>> 0;
}

function suitGlyph(suit: TarotCard["suit"], x: number, y: number, size: number, color: string) {
  if (suit === "cups") return <g transform={`translate(${x} ${y}) scale(${size})`} stroke={color} strokeWidth="2.2" strokeLinejoin="round" fill="none"><path d="M-9 -8h18l-2 9a7 7 0 0 1-14 0z" /><path d="M0 8v8m-6 2h12M9-5h4a4 4 0 0 1-4 6M-9-5h-4a4 4 0 0 0 4 6" /></g>;
  if (suit === "wands") return <g transform={`translate(${x} ${y}) rotate(26) scale(${size})`} stroke={color} strokeWidth="2.5" strokeLinecap="round" fill="none"><path d="M0 14V-14M0-3c-8-1-10-7-10-7m10 2c8-1 10-7 10-7M0 5c-7 0-8-4-8-4m8-3c7 0 8-4 8-4" /><circle cy="-15" r="2.6" fill={color} stroke="none" /></g>;
  if (suit === "swords") return <g transform={`translate(${x} ${y}) scale(${size})`} stroke={color} strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round" fill="none"><path d="M0-17 5 8 0 14-5 8z" /><path d="M-9 8h18M0 14v5m-4 2h8" /><path d="M-4-5 4 4m4-9-8 9" opacity=".7" /></g>;
  return <g transform={`translate(${x} ${y}) scale(${size})`} stroke={color} strokeWidth="1.8" fill="none"><circle r="12" /><path d="m0-8 2.3 5.3 5.7.5-4.3 3.7 1.3 5.6L0 2.1-5 5.1l1.3-5.6L-8-4.2l5.7-.5z" fill={color} fillOpacity=".18" /></g>;
}

function MajorScene({ symbol, seed, color, light }: { symbol: string; seed: number; color: string; light: string }) {
  const ground = 154 + (seed % 9);
  const leftHill = 18 + (seed % 26);
  const rightHill = 178 - (seed % 23);
  const starCount = 5 + (seed % 5);
  const hasFigure = !["The Star", "Wheel of Fortune", "Justice"].includes(symbol);
  return (
    <g>
      <circle cx="90" cy="95" r={39 + (seed % 12)} fill={color} fillOpacity=".12" />
      <circle cx="90" cy="95" r="30" fill="none" stroke={light} strokeOpacity=".38" strokeWidth=".8" />
      <circle cx={90 + ((seed % 13) - 6)} cy="89" r={12 + (seed % 7)} fill={light} fillOpacity=".75" />
      {Array.from({ length: starCount }, (_, index) => {
        const x = 17 + ((index * 43 + seed) % 146);
        const y = 25 + ((index * 29 + seed * 3) % 66);
        const radius = index % 3 === 0 ? 1.8 : 1.1;
        return <g key={index} transform={`translate(${x} ${y})`} fill={light} opacity={index % 2 ? ".68" : ".92"}><path d={`M0-${radius * 2.2}L${radius * .6} -${radius * .6} ${radius * 2.2} 0 ${radius * .6} ${radius * .6} 0 ${radius * 2.2} -${radius * .6} ${radius * .6} -${radius * 2.2} 0 -${radius * .6} -${radius * .6} -${radius * 2.2}z`} /></g>;
      })}
      <path d={`M0 ${ground + 5}Q${leftHill} ${ground - 25} 70 ${ground + 2}T${rightHill} ${ground - 4}T180 ${ground + 7}V220H0Z`} fill={color} fillOpacity=".18" />
      <path d={`M0 ${ground + 15}Q45 ${ground + 1} 88 ${ground + 16}T180 ${ground + 8}V225H0Z`} fill={color} fillOpacity=".27" />
      <path d={`M20 ${ground + 10}Q50 ${ground - 11} 77 ${ground + 11}`} stroke={light} strokeOpacity=".55" strokeWidth=".7" fill="none" />
      {symbol === "open road" && <g fill="none" stroke={light} strokeWidth="1.2" opacity=".8"><path d="M62 220q-10-35 1-63t-8-54" /><path d="M117 220q10-35-1-63t8-54" /><path d="M90 205v-12m0-12v-10" /></g>}
      {symbol === "wand" && <g fill="none" stroke={light} strokeWidth="2"><path d="M83 139 98 77" /><path d="M97 83q15-5 18-19m-28 29q-16-2-18-17" /><circle cx="98" cy="76" r="4" fill={light} /></g>}
      {symbol === "veil" && <g fill="none" stroke={light} strokeWidth="1.4"><path d="M50 177V78q40-38 80 0v99M59 175V83q31-29 62 0v92" /><path d="M90 75v96M71 82q-7 35 0 67m38-67q7 35 0 67" opacity=".6" /></g>}
      {symbol === "wild garden" && <g fill="none" stroke={light} strokeWidth="1.3"><path d="M90 181V102m0 34q-24-3-31-25m31 43q24-3 31-25" /><path d="M90 123c-7-12-25-9-23 2 2 9 15 11 23 17 8-6 21-8 23-17 2-11-16-14-23-2Z" fill={color} fillOpacity=".45" /><path d="M52 180q9-12 18 0m39 0q9-12 18 0" /></g>}
      {symbol === "seat of power" && <g fill="none" stroke={light} strokeWidth="1.7"><path d="M66 84h48v39H66zM60 81V65h9l5 13m46 3V65h-9l-5 13M70 123v40m40-40v40M70 143h40" /><path d="M82 92h16v18H82z" fill={color} fillOpacity=".36" /></g>}
      {symbol === "temple" && <g fill="none" stroke={light} strokeWidth="1.4"><path d="m52 94 38-22 38 22H52zm7 4h62m-55 0v48m18-48v48m20-48v48m18-48v48M52 149h76M49 158h82" /></g>}
      {symbol === "two hearts" && <g fill={light} fillOpacity=".65"><path d="M69 115c-17-15-27 6 0 27 26-21 16-42 0-27Z" /><path d="M111 115c-17-15-27 6 0 27 26-21 16-42 0-27Z" /></g>}
      {symbol === "chariot" && <g fill="none" stroke={light} strokeWidth="1.6"><path d="M62 94h56l-7 42H69zM70 137 60 162m44-25 10 25" /><circle cx="63" cy="166" r="10" /><circle cx="117" cy="166" r="10" /><path d="M90 83V64m-9 7 9-12 9 12M75 102h30" /></g>}
      {symbol === "lion" && <g fill="none" stroke={light} strokeWidth="1.7"><circle cx="90" cy="113" r="27" /><path d="M68 103q-14-20 2-24 9-1 15 10 13-14 24-5 10 9-1 18 10 13-2 24-16 13-31-1-10-9-7-22Z" /><path d="m80 113 5 3m14-3-5 3m-8 11q5 4 10 0" /></g>}
      {symbol === "lantern" && <g fill="none" stroke={light} strokeWidth="1.5"><path d="M78 91V78h24v13l8 9v45H70v-45zm-4 11h32m-16 0v31" /><path d="M82 122q-8-10 0-16m16 16q8-10 0-16" strokeWidth="2.5" /></g>}
      {symbol === "wheel" && <g fill="none" stroke={light} strokeWidth="1.2"><circle cx="90" cy="115" r="38" /><circle cx="90" cy="115" r="23" /><circle cx="90" cy="115" r="6" fill={light} /><path d="M90 77v32m27-21-22 22m33 5H96m-6 38v-32m-27 21 22-22m-33-5h33m5-38v32m27 21-22-22" /></g>}
      {symbol === "balanced scales" && <g fill="none" stroke={light} strokeWidth="1.5"><path d="M90 78v86M70 92h40m-20-13-5-8h10zm-20 15-15 26h30zm40 0-15 26h30zM69 166h42" /></g>}
      {symbol === "suspension" && <g fill="none" stroke={light} strokeWidth="1.5"><path d="M90 68v93M61 76h58M71 76v37l19 19 19-19V76" /><circle cx="90" cy="101" r="8" /><path d="m78 132 12 14 12-14" /></g>}
      {symbol === "moth" && <g fill="none" stroke={light} strokeWidth="1.4"><path d="M90 104c-4-35-40-37-38-2 2 18 19 28 38 20 19 8 36-2 38-20 2-35-34-33-38 2Zm0 0v63m-6-58-14-15m26 15 14-15m-21-3-6-14m11 14 6-14" /></g>}
      {symbol === "two vessels" && <g fill="none" stroke={light} strokeWidth="1.5"><path d="m63 89 26 5-6 34q-13 6-22-3zm54 0-26 5 6 34q13 6 22-3zM75 124l28-22m-23 44 21-16" /><path d="M48 164q42-16 84 0" /></g>}
      {symbol === "shadow" && <g fill="none" stroke={light} strokeWidth="1.5"><path d="M63 143V97q27-34 54 0v46zM77 105l-9-20m35 20 9-20m-30 26v13m18-13v13m-29 38h38" /><path d="M54 173q36-14 72 0" /></g>}
      {symbol === "lightning" && <g fill="none" stroke={light} strokeWidth="2"><path d="M50 91q16-17 32-4 14-25 31-6 22-5 20 14H50Zm42 4-18 32h17l-6 34 26-42H94l10-24Z" /></g>}
      {symbol === "star vessel" && <g fill="none" stroke={light} strokeWidth="1.4"><path d="M67 122q23-7 46 0l-4 27q-19 11-38 0zM78 123l-8 23m28-23 11 23" /><path d="M90 80v15m-7-8h14M49 105v10m-5-5h10m71 13v10m-5-5h10" /><path d="M57 162q32-15 66 0" /></g>}
      {symbol === "moonlit path" && <g fill="none" stroke={light} strokeWidth="1.3"><path d="M102 74a25 25 0 1 0 23 36 24 24 0 0 1-23-36Z" /><path d="M0 161q34-14 67 0t67 0 46 0M0 178q34-13 67 0t67 0 46 0" /><path d="M70 161q20-12 40 0" /></g>}
      {symbol === "sunflower" && <g fill="none" stroke={light} strokeWidth="1.4"><circle cx="90" cy="107" r="14" fill={color} fillOpacity=".55" />{Array.from({ length: 12 }, (_, index) => <ellipse key={index} cx="90" cy="84" rx="5" ry="11" transform={`rotate(${index * 30} 90 107)`} fill={light} fillOpacity=".4" />)}<path d="M90 122v48m0-23q-20 1-24-13m24 22q19-2 25-15" /></g>}
      {symbol === "wings" && <g fill="none" stroke={light} strokeWidth="1.4"><path d="M90 121q-21-42-43-34 9 32 40 47m6-13q21-42 43-34-9 32-40 47m-6-15v41" /><path d="M59 97q18 7 28 25m34-25q-18 7-28 25" /></g>}
      {symbol === "wreath" && <g fill="none" stroke={light} strokeWidth="1.5"><ellipse cx="90" cy="120" rx="33" ry="48" /><path d="M59 108q15-5 18-21m-18 43q16-5 18-20m-14 40q16-8 18-20m38-22q-15-5-18-21m18 43q-16-5-18-20m14 40q-16-8-18-20" /><circle cx="90" cy="75" r="4" fill={light}/><path d="m83 167 7 8 7-8" /></g>}
      {hasFigure && <g>
        <circle cx="90" cy="130" r="7" fill={light} fillOpacity=".85" />
        <path d={`M83 139 Q90 ${136 + (seed % 4)} 97 139 L104 165 Q101 177 90 181 Q79 177 76 165Z`} fill={color} fillOpacity=".54" stroke={light} strokeOpacity=".62" strokeWidth="1" />
        <path d="M81 146 68 162m31-16 13 16m-21 19-4 16m10-16 5 16" stroke={light} strokeOpacity=".72" strokeWidth="1.3" strokeLinecap="round" />
      </g>}
    </g>
  );
}

export function TarotArtwork({ card, deck = "classic", className }: TarotArtworkProps) {
  const seed = hashName(card.name);
  const palette = palettes[card.suit ?? "major"];
  const accent = deck === "modern" ? ["#f276ae", "#8554b0", "#f4d7ec"] : palette;
  const id = `card-${seed.toString(36)}-${deck}-${useId().replace(/:/g, "")}`;
  const name = card.name.replace(/^(The |A |An )/, "").toUpperCase();
  const symbol = majorSymbols[card.name];
  const pipCount = Math.min(card.number ?? 1, 10);
  const rows = Math.ceil(pipCount / 2);
  const tokenScale = pipCount > 7 ? 0.62 : pipCount > 4 ? 0.74 : 0.9;
  const suitColor = card.suit === "swords" ? "#b9e0ed" : card.suit === "cups" ? "#f2a0c2" : accent[2];

  return (
    <svg className={className} viewBox="0 0 180 250" role="img" aria-label={`Original illustration for ${card.name}`} xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id={`${id}-paper`} x1="0" y1="0" x2="1" y2="1"><stop stopColor={deck === "modern" ? "#2f1a2e" : "#201624"} /><stop offset=".5" stopColor="#17121f" /><stop offset="1" stopColor="#0d131c" /></linearGradient>
        <linearGradient id={`${id}-wash`} x1="0" y1="0" x2=".9" y2="1"><stop stopColor={accent[0]} stopOpacity=".65" /><stop offset="1" stopColor={accent[1]} stopOpacity=".08" /></linearGradient>
        <filter id={`${id}-grain`}><feTurbulence type="fractalNoise" baseFrequency=".7" numOctaves="2" stitchTiles="stitch" /><feColorMatrix values=".45 0 0 0 .2 .45 0 0 0 .18 .45 0 0 0 .24 0 0 0 .16 0" /></filter>
        <pattern id={`${id}-lines`} width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><path d="M0 0V8" stroke={accent[2]} strokeOpacity=".08" strokeWidth="1" /></pattern>
      </defs>
      <rect width="180" height="250" rx="8" fill={`url(#${id}-paper)`} />
      <rect width="180" height="250" rx="8" fill={`url(#${id}-wash)`} opacity=".38" />
      <path d="M0 0h180v250H0z" fill={`url(#${id}-lines)`} />
      <circle cx={22 + (seed % 130)} cy={64 + (seed % 31)} r="64" fill={accent[0]} opacity=".08" />
      <rect x="7" y="7" width="166" height="236" rx="5" fill="none" stroke={accent[2]} strokeOpacity=".34" strokeWidth=".8" />
      <path d="M12 19h18m120 0h18M12 231h18m120 0h18" stroke={accent[2]} strokeOpacity=".7" strokeWidth="1.2" />
      <g fill={accent[2]} opacity=".68"><circle cx="16" cy="16" r="1.4"/><circle cx="164" cy="16" r="1.4"/><circle cx="16" cy="234" r="1.4"/><circle cx="164" cy="234" r="1.4"/></g>
      <circle cx="90" cy="94" r="57" fill={`url(#${id}-wash)`} opacity=".24" />
      {card.arcana === "major" && symbol ? <MajorScene symbol={symbol} seed={seed} color={accent[0]} light={accent[2]} /> : (
        <g>
          <path d="M17 163q31-26 63-9t57-2q15-7 26-2v37H17Z" fill={accent[1]} opacity=".31" />
          <path d="M17 177q39-22 76-7t70-3v38H17Z" fill={accent[0]} opacity=".22" />
          {card.number && card.number < 11 ? Array.from({ length: pipCount }, (_, index) => {
            const row = Math.floor(index / 2);
            const column = index % 2;
            const x = column === 0 ? 66 : 114;
            const y = 77 + (rows > 1 ? row * Math.min(19, 92 / (rows - 1)) : 0) + (column === 1 && pipCount % 2 === 1 ? 8 : 0);
            return <g key={index}>{suitGlyph(card.suit, x + ((seed >> (index % 8)) % 7) - 3, y, tokenScale, suitColor)}</g>;
          }) : (
            <g>
              <path d="M70 107q20-26 40 0l-5 40H75Z" fill={accent[0]} fillOpacity=".48" stroke={accent[2]} strokeOpacity=".8" />
              <circle cx="90" cy="87" r="12" fill={accent[2]} fillOpacity=".8" />
              <path d={`M${79 + seed % 10} 80q8-18 26-6l-4 7Z`} fill={accent[1]} stroke={accent[2]} strokeOpacity=".75" />
              <path d="M78 147 66 164m36-17 13 17m-25-17v28" stroke={accent[2]} strokeOpacity=".75" strokeWidth="1.5" strokeLinecap="round" />
              {suitGlyph(card.suit, 125, 111, 0.72, suitColor)}
            </g>
          )}
          <path d={`M${34 + seed % 30} 59q15-15 30 0`} fill="none" stroke={accent[2]} strokeOpacity=".38" />
          <path d={`M${116 + seed % 20} 61q13-10 26 0`} fill="none" stroke={accent[2]} strokeOpacity=".33" />
        </g>
      )}
      <rect width="180" height="250" rx="8" filter={`url(#${id}-grain)`} opacity=".11" />
      <text x="90" y="222" fill={accent[2]} opacity=".9" textAnchor="middle" fontFamily="Georgia,serif" fontSize="8" letterSpacing="1.7">{name.slice(0, 21)}</text>
      <text x="90" y="234" fill={accent[2]} opacity=".47" textAnchor="middle" fontFamily="monospace" fontSize="5.5" letterSpacing="1.3">{card.arcana === "major" ? "MAJOR ARCANA" : `${card.suit?.toUpperCase()} · ${String(card.number ?? 1).padStart(2, "0")}`}</text>
    </svg>
  );
}
