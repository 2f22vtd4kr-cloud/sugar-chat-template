import { motion, useReducedMotion } from "framer-motion";
import { AudioLines, Sparkles } from "lucide-react";

interface CompanionMoodBoardProps {
  name: string;
  personality: string;
  id: string;
}

const soundscapes = [
  { mood: "After-hours glow", sound: "Slow-burn soul", scene: "City, after rain" },
  { mood: "Soft focus", sound: "Dream-pop loop", scene: "Studio at dusk" },
  { mood: "Cool-headed", sound: "Minimal piano", scene: "Quiet, clear morning" },
  { mood: "Electric pulse", sound: "Late-night house", scene: "Neon, no plans" },
  { mood: "Velvet strategy", sound: "Dark jazz", scene: "One more move" },
  { mood: "Warm company", sound: "Golden-hour R&B", scene: "Stay a little" },
];

export function CompanionMoodBoard({ id, name, personality }: CompanionMoodBoardProps) {
  const reduceMotion = useReducedMotion();
  const profileText = `${name} ${personality}`.toLowerCase();
  const seed = Array.from(id).reduce((value, char) => value + char.charCodeAt(0), 0);
  const matchingMood = profileText.match(/artist|creativ|dream/) ? 1
    : profileText.match(/poet/) ? 0
    : profileText.match(/mentor|strateg|discipl|executiv/) ? 2
    : profileText.match(/night|neon|bold|chaos|playful/) ? 3
    : profileText.match(/warm|gentle|support|protect|guardian/) ? 5
    : soundscapes[seed % soundscapes.length].mood === "Soft focus" ? 4 : seed % soundscapes.length;
  const scene = soundscapes[matchingMood];

  return (
    <div className="companion-moodboard" aria-label={`Mood collage for ${name}: ${scene.mood}, ${scene.sound}, ${scene.scene}`}>
      <div className="companion-moodboard-label"><Sparkles size={10} /> MOOD COLLAGE</div>
      {[scene.sound, scene.scene].map((note, index) => <motion.span key={note} className={`companion-moodboard-chip mood-chip-${index + 1}`} animate={reduceMotion ? undefined : { y: [0, -4, 0], rotate: [0, index ? 1.2 : -1.2, 0] }} transition={{ duration: 4.4 + index * 1.3, delay: index * .45, repeat: Infinity, ease: "easeInOut" }}><AudioLines size={10} /> {note}</motion.span>)}
      <motion.span className="companion-moodboard-title" animate={reduceMotion ? undefined : { opacity: [.72, 1, .72] }} transition={{ duration: 4.2, repeat: Infinity, ease: "easeInOut" }}>{scene.mood}</motion.span>
      <span className="companion-moodboard-orbit" aria-hidden="true" />
    </div>
  );
}
