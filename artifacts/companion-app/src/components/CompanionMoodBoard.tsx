import { motion, useReducedMotion } from "framer-motion";
import { Sparkles } from "lucide-react";

interface CompanionMoodBoardProps {
  name: string;
  personality: string;
  id: string;
}

type Sprite = { col: number; row: number; className: string; delay: number; duration: number };
type MoodScene = { label: string; note: string; tint: string; sprites: Sprite[] };

const sprite = (col: number, row: number, className: string, delay = 0, duration = 5.8): Sprite =>
  ({ col, row, className, delay, duration });

const scenes: Record<string, MoodScene> = {
  dreamer: {
    label: "Soft focus",
    note: "Dream-pop · blue hour",
    tint: "lavender",
    sprites: [sprite(1, 0, "hero"), sprite(0, 1, "left", .6, 6.8), sprite(2, 1, "right", 1.1, 7.2)],
  },
  poet: {
    label: "After hours",
    note: "Slow soul · city rain",
    tint: "rose",
    sprites: [sprite(0, 0, "hero"), sprite(1, 1, "left", .5, 6.4), sprite(2, 0, "right", 1.2, 7.1)],
  },
  strategist: {
    label: "Velvet strategy",
    note: "Dark jazz · low light",
    tint: "gold",
    sprites: [sprite(2, 0, "hero"), sprite(1, 0, "left", .7, 6.5), sprite(0, 1, "right", 1.25, 7.4)],
  },
  electric: {
    label: "Electric pulse",
    note: "Night drive · no plans",
    tint: "violet",
    sprites: [sprite(2, 1, "hero"), sprite(0, 0, "left", .55, 6.1), sprite(1, 1, "right", 1.1, 7.3)],
  },
  warm: {
    label: "Warm company",
    note: "Golden hour · slow R&B",
    tint: "peach",
    sprites: [sprite(0, 1, "hero"), sprite(2, 1, "left", .6, 6.7), sprite(1, 0, "right", 1.15, 7.5)],
  },
  mystic: {
    label: "Reading the signs",
    note: "Ambient · velvet night",
    tint: "blue",
    sprites: [sprite(1, 0, "hero"), sprite(2, 0, "left", .65, 6.6), sprite(0, 0, "right", 1.2, 7.4)],
  },
};

function resolveScene(name: string, personality: string, id: string): MoodScene {
  const profile = `${name} ${personality}`.toLowerCase();
  if (/artist|creativ|dream|expressive/.test(profile)) return scenes.dreamer;
  if (/poet|writer|romantic|story/.test(profile)) return scenes.poet;
  if (/mentor|strateg|discipl|scholar|executiv|intellectual/.test(profile)) return scenes.strategist;
  if (/night|neon|bold|chaos|playful|adventur/.test(profile)) return scenes.electric;
  if (/warm|gentle|support|protect|guardian|kind/.test(profile)) return scenes.warm;
  if (/mystic|occult|witch|mysterious|intuitive/.test(profile)) return scenes.mystic;
  const seed = Array.from(id).reduce((sum, char) => sum + char.charCodeAt(0), 0);
  return Object.values(scenes)[seed % Object.keys(scenes).length];
}

export function CompanionMoodBoard({ id, name, personality }: CompanionMoodBoardProps) {
  const reduceMotion = useReducedMotion();
  const scene = resolveScene(name, personality, id);

  return (
    <div className={`companion-moodboard mood-${scene.tint}`} aria-label={`${name}'s mood: ${scene.label}. ${scene.note}`}>
      <div className="companion-moodboard-label"><Sparkles size={10} /> {scene.label}</div>
      <div className="companion-moodboard-note">{scene.note}</div>
      {scene.sprites.map((item) => (
        <motion.span
          key={item.className}
          className={`companion-mood-sprite ${item.className}`}
          aria-hidden="true"
          style={{
            backgroundImage: `url(${import.meta.env.BASE_URL}rubber-toy-sprites.png)`,
            backgroundPosition: `${item.col * 50}% ${item.row * 100}%`,
          }}
          animate={reduceMotion ? undefined : {
            y: [0, item.className === "hero" ? -12 : -8, 0],
            rotate: [item.className === "left" ? -11 : 8, item.className === "left" ? -5 : 14, item.className === "left" ? -11 : 8],
            scale: item.className === "hero" ? [1, 1.045, 1] : [1, 1.06, 1],
          }}
          transition={{ duration: item.duration, delay: item.delay, repeat: Infinity, ease: "easeInOut" }}
        />
      ))}
      <div className="companion-moodboard-glint" aria-hidden="true" />
    </div>
  );
}
