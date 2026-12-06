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
  { src: "/3d/rose.png", size: 260, depth: 28, duration: 9, blur: 0, opacity: 0.95, top: "54%", left: "-14%" },
  { src: "/3d/heart.png", size: 170, depth: 18, duration: 7, blur: 1, opacity: 0.85, top: "18%", right: "-8%" },
  { src: "/3d/moon.png", size: 200, depth: 14, duration: 11, blur: 1.5, opacity: 0.8, top: "46%", left: "-8%" },
  { src: "/3d/star.png", size: 150, depth: 34, duration: 8, blur: 0, opacity: 0.9, top: "68%", right: "-4%" },
  { src: "/3d/crystal.png", size: 300, depth: 22, duration: 12, blur: 2, opacity: 0.75, bottom: "-6%", right: "-14%" },
  { src: "/3d/crown.png", size: 130, depth: 40, duration: 6.5, blur: 2.5, opacity: 0.6, top: "34%", left: "62%" },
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
