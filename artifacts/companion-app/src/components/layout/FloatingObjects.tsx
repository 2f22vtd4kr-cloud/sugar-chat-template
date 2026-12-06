import { useEffect } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform, type MotionValue } from "framer-motion";

interface FloatingObjectSpec {
  file: string;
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

// Keep the artwork near the edges so it frames the interface instead of obscuring controls.
const floatingObjects: FloatingObjectSpec[] = [
  { file: "sunglasses.webp", size: 116, depth: 22, duration: 8, blur: 0, opacity: .72, top: "16%", left: "1%", centerX: .13, centerY: .22 },
  { file: "heart.webp", size: 94, depth: 18, duration: 7, blur: .5, opacity: .64, top: "12%", right: "2%", centerX: .88, centerY: .19 },
  { file: "cherries.webp", size: 92, depth: 30, duration: 6.5, blur: 0, opacity: .7, top: "39%", left: "0%", centerX: .11, centerY: .43 },
  { file: "crown.webp", size: 82, depth: 34, duration: 7.5, blur: 1.5, opacity: .48, top: "31%", right: "3%", centerX: .88, centerY: .35 },
  { file: "lipgloss.webp", size: 108, depth: 22, duration: 10, blur: 0, opacity: .66, top: "58%", right: "0%", centerX: .91, centerY: .62 },
  { file: "moon.webp", size: 106, depth: 14, duration: 11, blur: 1, opacity: .56, top: "61%", left: "0%", centerX: .10, centerY: .66 },
  { file: "perfume.webp", size: 112, depth: 26, duration: 9.5, blur: 0, opacity: .62, bottom: "13%", right: "1%", centerX: .89, centerY: .83 },
  { file: "lips.webp", size: 90, depth: 28, duration: 7, blur: .5, opacity: .58, bottom: "15%", left: "1%", centerX: .11, centerY: .82 },
  { file: "star.webp", size: 68, depth: 36, duration: 6, blur: 0, opacity: .7, top: "5%", left: "46%", centerX: .5, centerY: .1 },
  { file: "champagne.webp", size: 118, depth: 20, duration: 12, blur: 1.5, opacity: .5, bottom: "2%", right: "8%", centerX: .83, centerY: .95 },
  { file: "rose.webp", size: 132, depth: 24, duration: 9, blur: 0, opacity: .68, bottom: "1%", left: "5%", centerX: .17, centerY: .95 },
  { file: "crystal.webp", size: 74, depth: 32, duration: 8.5, blur: 2, opacity: .42, top: "82%", left: "45%", centerX: .5, centerY: .87 },
];

const MORPH_SELECTOR = ".morph-press, .tarot-primary-button, .tarot-secondary-button, .companion-tile, .page-companions .glass-card.group, .shop-item-card, .tarot-companion-card";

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
    if (!w || !h || (px as number) < -5000) return 0;
    const dx = (px as number) - spec.centerX * w;
    const dy = (py as number) - spec.centerY * h;
    const distance = Math.hypot(dx, dy);
    const reach = 185;
    const force = distance < reach ? (reach - distance) / reach : 0;
    const push = distance > 0 ? -(dx / distance) * 24 * force : 0;
    return ((px as number) / w - 0.5) * spec.depth * 0.28 + push;
  });
  const y = useTransform([pointerX, pointerY, viewportWidth, viewportHeight], ([px, py, width, height]) => {
    const w = width as number;
    const h = height as number;
    if (!w || !h || (px as number) < -5000) return 0;
    const dx = (px as number) - spec.centerX * w;
    const dy = (py as number) - spec.centerY * h;
    const distance = Math.hypot(dx, dy);
    const reach = 185;
    const force = distance < reach ? (reach - distance) / reach : 0;
    const push = distance > 0 ? -(dy / distance) * 24 * force : 0;
    return ((py as number) / h - 0.5) * spec.depth * 0.28 + push;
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
        src={`${import.meta.env.BASE_URL}3d/${spec.file}`}
        alt=""
        draggable={false}
        loading="lazy"
        animate={reduceMotion ? undefined : { y: [0, -11, 0], rotate: [-4, 4, -4] }}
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
    const syncViewport = () => {
      viewportWidth.set(window.innerWidth);
      viewportHeight.set(window.innerHeight);
    };
    syncViewport();

    const handlePointerMove = (event: PointerEvent) => {
      if (reduceMotion) return;
      syncViewport();
      pointerX.set(event.clientX);
      pointerY.set(event.clientY);

      const target = event.target instanceof Element ? event.target.closest<HTMLElement>(MORPH_SELECTOR) : null;
      if (!target) return;
      const rect = target.getBoundingClientRect();
      const x = (event.clientX - rect.left) / Math.max(1, rect.width);
      const y = (event.clientY - rect.top) / Math.max(1, rect.height);
      target.style.setProperty("--mx", `${event.clientX - rect.left}px`);
      target.style.setProperty("--my", `${event.clientY - rect.top}px`);
      target.style.setProperty("--sugar-light-x", `${(x * 100).toFixed(1)}%`);
      target.style.setProperty("--sugar-light-y", `${(y * 100).toFixed(1)}%`);
      target.style.setProperty("--sugar-tilt-x", `${((x - 0.5) * 3.2).toFixed(2)}deg`);
      target.style.setProperty("--sugar-tilt-y", `${((0.5 - y) * 3.2).toFixed(2)}deg`);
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
        <FloatingObject key={spec.file} spec={spec} pointerX={pointerX} pointerY={pointerY} viewportWidth={viewportWidth} viewportHeight={viewportHeight} reduceMotion={reduceMotion} />
      ))}
    </div>
  );
}
