import { motion, useReducedMotion } from "framer-motion";
import { Sparkles } from "lucide-react";

interface CompanionMoodBoardProps {
  name: string;
  personality: string;
  id: string;
}

type MoodObject = { file: string; slot: "hero" | "left" | "right"; delay: number; duration: number; tilt: number };
type MoodScene = { label: string; note: string; tint: string; objects: MoodObject[] };

const object = (file: string, slot: MoodObject["slot"], delay = 0, duration = 6.5, tilt = 0): MoodObject =>
  ({ file, slot, delay, duration, tilt });

const scenes: Record<string, MoodScene> = {
  dreamer: {
    label: "Soft focus",
    note: "Dream-pop · blue hour",
    tint: "lavender",
    objects: [object("crystal.webp", "hero", 0, 7.2, -7), object("moon.webp", "left", .45, 8, 9), object("star.webp", "right", .9, 6.4, -12)],
  },
  poet: {
    label: "After hours",
    note: "Slow soul · city rain",
    tint: "rose",
    objects: [object("rose.webp", "hero", 0, 7.4, -8), object("lips.webp", "left", .55, 6.5, 10), object("cherries.webp", "right", 1, 7.8, -10)],
  },
  strategist: {
    label: "Velvet strategy",
    note: "Dark jazz · low light",
    tint: "gold",
    objects: [object("crown.webp", "hero", 0, 7.8, 5), object("perfume.webp", "left", .6, 8.2, -8), object("champagne.webp", "right", 1.1, 7.1, 8)],
  },
  electric: {
    label: "Electric pulse",
    note: "Night drive · no plans",
    tint: "violet",
    objects: [object("sunglasses.webp", "hero", 0, 6.2, -8), object("lipgloss.webp", "left", .5, 7, 12), object("cherries.webp", "right", 1, 6.7, -9)],
  },
  warm: {
    label: "Warm company",
    note: "Golden hour · slow R&B",
    tint: "peach",
    objects: [object("heart.webp", "hero", 0, 7.4, 5), object("rose.webp", "left", .55, 8.1, -9), object("champagne.webp", "right", 1.05, 7.2, 8)],
  },
  mystic: {
    label: "Reading the signs",
    note: "Ambient · velvet night",
    tint: "blue",
    objects: [object("crystal.webp", "hero", 0, 7.6, -6), object("moon.webp", "left", .6, 8.4, 10), object("star.webp", "right", 1.15, 6.8, -12)],
  },
};

const characterScenes: Record<string, MoodScene> = {
  "elena-voss": { label: "Soft focus", note: "Art books · slow mornings", tint: "lavender", objects: [object("crystal.webp", "hero", 0, 7.2, -7), object("rose.webp", "left", .5, 8, 9), object("perfume.webp", "right", 1, 6.8, -10)] },
  "mia-reyes": { label: "Out of office", note: "Road trips · bright ideas", tint: "peach", objects: [object("sunglasses.webp", "hero", 0, 6.2, -8), object("cherries.webp", "left", .5, 7, 12), object("champagne.webp", "right", 1, 7.4, -9)] },
  "raven-noir": { label: "After hours", note: "Slow jazz · city rain", tint: "rose", objects: [object("rose.webp", "hero", 0, 7.4, -8), object("moon.webp", "left", .55, 8, 10), object("lips.webp", "right", 1, 6.5, -10)] },
  "hana-sato": { label: "Quiet rituals", note: "Tea steam · first light", tint: "peach", objects: [object("moon.webp", "hero", 0, 7.6, -5), object("rose.webp", "left", .55, 8.1, -9), object("heart.webp", "right", 1.05, 7.2, 8)] },
  "lilith-vex": { label: "Electric mischief", note: "Neon nights · no rules", tint: "violet", objects: [object("lips.webp", "hero", 0, 6.2, -8), object("sunglasses.webp", "left", .5, 7, 12), object("cherries.webp", "right", 1, 6.7, -9)] },
  "alex-rivera": { label: "City wanderer", note: "Late trains · good playlists", tint: "blue", objects: [object("sunglasses.webp", "hero", 0, 6.8, -7), object("star.webp", "left", .55, 7.6, 10), object("champagne.webp", "right", 1, 7.1, -8)] },
  "isabella-rose": { label: "Little luxuries", note: "Silk details · golden hour", tint: "rose", objects: [object("perfume.webp", "hero", 0, 7.5, 5), object("rose.webp", "left", .55, 8.1, -9), object("crown.webp", "right", 1.05, 7.2, 8)] },
  "nya-miko": { label: "Playful daydream", note: "Color studies · sweet chaos", tint: "lavender", objects: [object("cherries.webp", "hero", 0, 6.4, -8), object("lipgloss.webp", "left", .5, 7, 12), object("star.webp", "right", 1, 6.7, -9)] },
  "rhea-kane": { label: "Velvet strategy", note: "Clear plans · dark espresso", tint: "gold", objects: [object("crown.webp", "hero", 0, 7.8, 5), object("crystal.webp", "left", .6, 8.2, -8), object("perfume.webp", "right", 1.1, 7.1, 8)] },
  "sophie-laurent": { label: "Warm company", note: "Small gestures · soft light", tint: "peach", objects: [object("heart.webp", "hero", 0, 7.4, 5), object("rose.webp", "left", .55, 8.1, -9), object("champagne.webp", "right", 1.05, 7.2, 8)] },
  "sylvana-nightwhisper": { label: "Moonlit stories", note: "Folklore · quiet skies", tint: "blue", objects: [object("moon.webp", "hero", 0, 7.6, -6), object("crystal.webp", "left", .6, 8.4, 10), object("star.webp", "right", 1.15, 6.8, -12)] },
  "victoria-hale": { label: "Quiet authority", note: "Black tie · precise details", tint: "gold", objects: [object("crown.webp", "hero", 0, 7.8, 5), object("champagne.webp", "left", .6, 8.2, -8), object("perfume.webp", "right", 1.1, 7.1, 8)] },
};

function resolveScene(name: string, personality: string, id: string): MoodScene {
  if (characterScenes[id]) return characterScenes[id];
  const profile = `${name} ${personality}`.toLowerCase();
  if (/artist|creativ|dream|expressive|imagin/.test(profile)) return scenes.dreamer;
  if (/poet|writer|romantic|story|literary/.test(profile)) return scenes.poet;
  if (/mentor|strateg|discipl|scholar|executiv|intellectual|leader/.test(profile)) return scenes.strategist;
  if (/night|neon|bold|chaos|playful|adventur|rebel/.test(profile)) return scenes.electric;
  if (/warm|gentle|support|protect|guardian|kind|caring/.test(profile)) return scenes.warm;
  if (/mystic|occult|witch|mysterious|intuitive|spiritual/.test(profile)) return scenes.mystic;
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
      {scene.objects.map((item) => (
        <motion.img
          key={item.file}
          className={`companion-mood-object ${item.slot}`}
          src={`${import.meta.env.BASE_URL}3d/${item.file}`}
          alt=""
          aria-hidden="true"
          draggable={false}
          loading="lazy"
          initial={false}
          animate={reduceMotion ? undefined : {
            y: [0, item.slot === "hero" ? -13 : -9, 0],
            rotate: [item.tilt - 3, item.tilt + 4, item.tilt - 3],
            scale: item.slot === "hero" ? [1, 1.055, 1] : [1, 1.04, 1],
          }}
          transition={{ duration: item.duration, delay: item.delay, repeat: Infinity, ease: "easeInOut" }}
        />
      ))}
      <div className="companion-moodboard-glint" aria-hidden="true" />
    </div>
  );
}
