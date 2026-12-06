import { useEffect } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform, type MotionValue } from "framer-motion";

interface FloatingObjectSpec {
  src: string;
  size: number;
  depth: number;
  centerX: number;
  centerY: number;
  duration: number;
  blur: number;
  opacity: number;
  top?: string;
  bottom?: string;
  left?: string;
  right?: string;
}

const floatingObjects: FloatingObjectSpec[] = [
  { src: "/3d/sunglasses.webp", size: 170, depth: 30, duration: 8, blur: 0, opacity: 0.95, top: "20%", left: "-16%", centerX: 0.06, centerY: 0.25 },
  { src: "/3d/heart.webp", size: 130, depth: 18, duration: 7, blur: 1, opacity: 0.85, top: "14%", right: "-6%", centerX: 0.89, centerY: 0.20 },
  { src: "/3d/cherries.webp", size: 110, depth: 36, duration: 6.5, blur: 0, opacity: 0.9, top: "30%", left: "-6%", centerX: 0.08, centerY: 0.36 },
  { src: "/3d/crown.webp", size: 100, depth: 40, duration: 7.5, blur: 2.5, opacity: 0.55, top: "26%", right: "18%", centerX: 0.69, centerY: 0.32 },
  { src: "/3d/lipgloss.webp", size: 140, depth: 22, duration: 10, blur: 0.5, opacity: 0.85, top: "50%", right: "-12%", centerX: 0.94, centerY: 0.58 },
  { src: "/3d/moon.webp", size: 150, depth: 14, duration: 11, blur: 1.5, opacity: 0.7, top: "50%", left: "-9%", centerX: 0.10, centerY: 0.59 },
  { src: "/3d/perfume.webp", size: 150, depth: 26, duration: 9.5, blur: 0, opacity: 0.9, top: "60%", right: "-7%", centerX: 0.91, centerY: 0.69 },
  { src: "/3d/lips.webp", size: 120, depth: 32, duration: 7, blur: 1, opacity: 0.8, top: "70%", left: "-5%", centerX: 0.10, centerY: 0.77 },
  { src: "/3d/star.webp", size: 80, depth: 44, duration: 6, blur: 0, opacity: 0.9, top: "8%", left: "48%", centerX: 0.58, centerY: 0.12 },
  { src: "/3d/champagne.webp", size: 170, depth: 20, duration: 12, blur: 2, opacity: 0.7, bottom: "-4%", right: "-10%", centerX: 0.88, centerY: 0.94 },
  { src: "/3d/rose.webp", size: 190, depth: 28, duration: 9, blur: 0, opacity: 0.95, bottom: "-6%", left: "-12%", centerX: 0.12, centerY: 0.94 },
  { src: "/3d/crystal.webp", size: 90, depth: 38, duration: 8.5, blur: 3, opacity: 0.5, top: "82%", left: "46%", centerX: 0.57, centerY: 0.87 },
];

const MORPH_SELECTOR = ".morph-press, .tarot-primary-button, .tarot-secondary-button";

function FloatingObject({
  spec,
  pointerX,
  pointerY,
  viewportWidth,
  viewportHeight,
  reduceMotion,
}: {
  spec: FloatingObjectSpec;
  pointerX: MotionValue<number>;
  pointerY: MotionValue<number>;
  viewportWidth: MotionValue<number>;
  viewportHeight: MotionValue<number>;
  reduceMotion: boolean | null;
}) {
  const x = useTransform([pointerX, pointerY, viewportWidth, viewportHeight], ([px, py, width, height]) => {
    const w = width as number;
    const h = height as number;
    if (!w || !h) return 0;
    const dx = (px as number) - spec.centerX * w;
    const dy = (py as number) - spec.centerY * h;
    const distance = Math.hypot(dx, dy);
    const reach = 190;
    const force = distance < reach ? (reach - distance) / reach : 0;
    const push = distance > 0 ? -(dx / distance) * 30 * force : 0;
    return ((px as number) / w - 0.5) * spec.depth * 0.35 + push;
  });
  const y = useTransform([pointerX, pointerY, viewportWidth, viewportHeight], ([px, py, width, height]) => {
    const w = width as number;
    const h = height as number;
    if (!w || !h) return 0;
    const dx = (px as number) - spec.centerX * w;
    const dy = (py as number) - spec.centerY * h;
    const distance = Math.hypot(dx, dy);
    const reach = 190;
    const force = distance < reach ? (reach - distance) / reach : 0;
    const push = distance > 0 ? -(dy / distance) * 30 * force : 0;
    return ((py as number) / h - 0.5) * spec.depth * 0.35 + push;
  });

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
  const pointerX = useSpring(-10000, { stiffness: 90, damping: 24 });
  const pointerY = useSpring(-10000, { stiffness: 90, damping: 24 });
  const viewportWidth = useMotionValue(0);
  const viewportHeight = useMotionValue(0);

  useEffect(() => {
    if (reduceMotion) return;

    const syncViewport = () => {
      viewportWidth.set(window.innerWidth);
      viewportHeight.set(window.innerHeight);
    };
    syncViewport();
    const handlePointerMove = (event: PointerEvent) => {
      syncViewport();
      pointerX.set(event.clientX);
      pointerY.set(event.clientY);

      const target = event.target instanceof Element ? event.target.closest<HTMLElement>(MORPH_SELECTOR) : null;
      if (!target) return;
      const rect = target.getBoundingClientRect();
      target.style.setProperty("--mx", `${event.clientX - rect.left}px`);
      target.style.setProperty("--my", `${event.clientY - rect.top}px`);
    };

    const releasePointer = () => {
      pointerX.set(-10000);
      pointerY.set(-10000);
    };
    window.addEventListener("resize", syncViewport, { passive: true });
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerup", releasePointer, { passive: true });
    window.addEventListener("pointercancel", releasePointer, { passive: true });
    window.addEventListener("pointerleave", releasePointer, { passive: true });
    return () => {
      window.removeEventListener("resize", syncViewport);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", releasePointer);
      window.removeEventListener("pointercancel", releasePointer);
      window.removeEventListener("pointerleave", releasePointer);
    };
  }, [pointerX, pointerY, viewportWidth, viewportHeight, reduceMotion]);

  return (
    <div className="app-floating-objects" aria-hidden="true">
      {floatingObjects.map((spec) => (
        <FloatingObject key={spec.src} spec={spec} pointerX={pointerX} pointerY={pointerY} viewportWidth={viewportWidth} viewportHeight={viewportHeight} reduceMotion={reduceMotion} />
      ))}
    </div>
  );
}
