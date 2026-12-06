import { useEffect } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform, type MotionValue } from "framer-motion";

interface FloatingObjectSpec {
  src: string;
  size: number;
  depth: number;
  duration: number;
  blur: number;
  opacity: number;
  top?: string;
  bottom?: string;
  left?: string;
  right?: string;
}

const floatingObjects: FloatingObjectSpec[] = [
  { src: "/3d/sunglasses.webp", size: 170, depth: 30, duration: 8, blur: 0, opacity: 0.95, top: "20%", left: "-16%" },
  { src: "/3d/heart.webp", size: 130, depth: 18, duration: 7, blur: 1, opacity: 0.85, top: "14%", right: "-6%" },
  { src: "/3d/cherries.webp", size: 110, depth: 36, duration: 6.5, blur: 0, opacity: 0.9, top: "30%", left: "-6%" },
  { src: "/3d/crown.webp", size: 100, depth: 40, duration: 7.5, blur: 2.5, opacity: 0.55, top: "26%", right: "18%" },
  { src: "/3d/lipgloss.webp", size: 140, depth: 22, duration: 10, blur: 0.5, opacity: 0.85, top: "50%", right: "-12%" },
  { src: "/3d/moon.webp", size: 150, depth: 14, duration: 11, blur: 1.5, opacity: 0.7, top: "50%", left: "-9%" },
  { src: "/3d/perfume.webp", size: 150, depth: 26, duration: 9.5, blur: 0, opacity: 0.9, top: "60%", right: "-7%" },
  { src: "/3d/lips.webp", size: 120, depth: 32, duration: 7, blur: 1, opacity: 0.8, top: "70%", left: "-5%" },
  { src: "/3d/star.webp", size: 80, depth: 44, duration: 6, blur: 0, opacity: 0.9, top: "8%", left: "48%" },
  { src: "/3d/champagne.webp", size: 170, depth: 20, duration: 12, blur: 2, opacity: 0.7, bottom: "-4%", right: "-10%" },
  { src: "/3d/rose.webp", size: 190, depth: 28, duration: 9, blur: 0, opacity: 0.95, bottom: "-6%", left: "-12%" },
  { src: "/3d/crystal.webp", size: 90, depth: 38, duration: 8.5, blur: 3, opacity: 0.5, top: "82%", left: "46%" },
];

const MORPH_SELECTOR = ".morph-press, .tarot-primary-button, .tarot-secondary-button";

function FloatingObject({
  spec,
  pointerX,
  pointerY,
  reduceMotion,
}: {
  spec: FloatingObjectSpec;
  pointerX: MotionValue<number>;
  pointerY: MotionValue<number>;
  reduceMotion: boolean | null;
}) {
  const x = useTransform(pointerX, (value) => value * spec.depth);
  const y = useTransform(pointerY, (value) => value * spec.depth);

  return (
    <motion.div
      className="app-floating-object"
      style={{
        width: spec.size,
        height: spec.size,
        top: spec.top,
        bottom: spec.bottom,
        left: spec.left,
        right: spec.right,
        x,
        y,
        filter: `blur(${spec.blur}px)`,
        opacity: spec.opacity,
      }}
    >
      <motion.img
        src={spec.src}
        alt=""
        draggable={false}
        animate={reduceMotion ? undefined : { y: [0, -14, 0], rotate: [-4, 4, -4] }}
        transition={{ duration: spec.duration, repeat: Infinity, ease: "easeInOut" }}
      />
    </motion.div>
  );
}

export function FloatingObjects() {
  const reduceMotion = useReducedMotion();
  const pointerX = useSpring(0, { stiffness: 60, damping: 20 });
  const pointerY = useSpring(0, { stiffness: 60, damping: 20 });

  useEffect(() => {
    if (reduceMotion) return;

    const handlePointerMove = (event: PointerEvent) => {
      pointerX.set(event.clientX / window.innerWidth - 0.5);
      pointerY.set(event.clientY / window.innerHeight - 0.5);

      const target = event.target instanceof Element ? event.target.closest<HTMLElement>(MORPH_SELECTOR) : null;
      if (!target) return;
      const rect = target.getBoundingClientRect();
      target.style.setProperty("--mx", `${event.clientX - rect.left}px`);
      target.style.setProperty("--my", `${event.clientY - rect.top}px`);
    };

    window.addEventListener("pointermove", handlePointerMove);
    return () => window.removeEventListener("pointermove", handlePointerMove);
  }, [pointerX, pointerY, reduceMotion]);

  return (
    <div className="app-floating-objects" aria-hidden="true">
      {floatingObjects.map((spec) => (
        <FloatingObject key={spec.src} spec={spec} pointerX={pointerX} pointerY={pointerY} reduceMotion={reduceMotion} />
      ))}
    </div>
  );
}
