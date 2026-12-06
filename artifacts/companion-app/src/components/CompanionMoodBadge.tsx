import { motion, useReducedMotion } from "framer-motion";
import { companionMood } from "@/lib/artwork";

interface CompanionMoodBadgeProps {
  personality: string;
  companionName: string;
  className?: string;
}

export function CompanionMoodBadge({ personality, companionName, className = "" }: CompanionMoodBadgeProps) {
  const mood = companionMood(personality);
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      whileHover={reduceMotion ? undefined : { scale: 1.08, rotate: -3 }}
      className={`mood-glass-badge ${className}`}
      aria-label={`${companionName}: ${mood.label}`}
      title={mood.label}
    >
      <motion.span
        className="mood-sprite"
        aria-hidden="true"
        style={{
          backgroundImage: `url(${import.meta.env.BASE_URL}rubber-toy-sprites.png)`,
          backgroundPosition: `${mood.col * 50}% ${mood.row * 100}%`,
        }}
        animate={reduceMotion ? undefined : { y: [0, -3, 0], rotate: [-4, 4, -4] }}
        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
      />
    </motion.div>
  );
}
