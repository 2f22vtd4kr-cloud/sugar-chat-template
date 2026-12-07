import { useEffect, useState } from "react";
import { motion, useAnimationControls, useMotionValue, useReducedMotion, useSpring, useTransform, type MotionValue } from "framer-motion";

interface FloatingObjectSpec {
  file: string; size: number; depth: number; centerX: number; centerY: number;
  duration: number; opacity: number; rotate: number;
  top?: string; bottom?: string; left?: string; right?: string;
}

/** A curated collection of large 3D keepsakes, framing rather than crowding the UI. */
const floatingObjects: FloatingObjectSpec[] = [
  { file: "cherries.webp", size: 202, depth: 26, duration: 17, opacity: .82, rotate: 7, top: "8%", left: "-5%", centerX: .04, centerY: .12 },
  { file: "sunglasses.webp", size: 184, depth: 20, duration: 21, opacity: .76, rotate: 8, top: "13%", right: "-7%", centerX: .96, centerY: .18 },
  { file: "lipgloss.webp", size: 190, depth: 32, duration: 19, opacity: .78, rotate: 6, top: "42%", left: "-8%", centerX: .02, centerY: .46 },
  { file: "heart.webp", size: 172, depth: 18, duration: 23, opacity: .72, rotate: 6, top: "39%", right: "-7%", centerX: .97, centerY: .43 },
  { file: "perfume.webp", size: 196, depth: 28, duration: 20, opacity: .76, rotate: 7, bottom: "9%", left: "-5%", centerX: .05, centerY: .9 },
  { file: "champagne.webp", size: 204, depth: 22, duration: 24, opacity: .7, rotate: 5, bottom: "5%", right: "-7%", centerX: .96, centerY: .92 },
  { file: "rose.webp", size: 158, depth: 34, duration: 18, opacity: .64, rotate: 8, top: "1%", left: "42%", centerX: .5, centerY: .05 },
  { file: "crystal.webp", size: 148, depth: 30, duration: 22, opacity: .58, rotate: 6, bottom: "-2%", left: "43%", centerX: .5, centerY: .98 },
];

const MORPH_SELECTOR = ".morph-press, .tarot-primary-button, .tarot-secondary-button, .companion-tile, .feature-tile, .page-companions .glass-card.group, .page-conversations .glass-card.group, .page-inventory [role=button], .page-credits [data-slot=card], .page-plans [data-slot=card], .shop-item-card, .tarot-companion-card";

function FloatingObject({ spec, pointerX, pointerY, viewportWidth, viewportHeight, reduceMotion, index, isPageVisible }: {
  spec: FloatingObjectSpec; pointerX: MotionValue<number>; pointerY: MotionValue<number>;
  viewportWidth: MotionValue<number>; viewportHeight: MotionValue<number>;
  reduceMotion: boolean | null; index: number; isPageVisible: boolean;
}) {
  const animationControls = useAnimationControls();
  useEffect(() => {
    if (reduceMotion || !isPageVisible) {
      animationControls.stop();
      return;
    }

    void animationControls.start({
      y: [0, -9 - (index % 3) * 2, 0],
      rotate: [-spec.rotate, spec.rotate * .72, -spec.rotate],
      scale: [1, 1.018 + (index % 2) * .008, 1],
      transition: { duration: spec.duration, delay: -(index * 1.73), repeat: Infinity, ease: "easeInOut" },
    });
    return () => animationControls.stop();
  }, [animationControls, index, isPageVisible, reduceMotion, spec.duration, spec.rotate]);

  const x = useTransform([pointerX, pointerY, viewportWidth, viewportHeight], ([px, py, width, height]) => {
    const w = width as number, h = height as number;
    if (!w || !h || (px as number) < -5000) return 0;
    const dx = (px as number) - spec.centerX * w, dy = (py as number) - spec.centerY * h;
    const distance = Math.hypot(dx, dy), reach = 230;
    const force = distance < reach ? Math.pow((reach - distance) / reach, 1.5) : 0;
    return ((px as number) / w - .5) * spec.depth * .34 + (distance > 0 ? -(dx / distance) * 17 * force : 0);
  });
  const y = useTransform([pointerX, pointerY, viewportWidth, viewportHeight], ([px, py, width, height]) => {
    const w = width as number, h = height as number;
    if (!w || !h || (px as number) < -5000) return 0;
    const dx = (px as number) - spec.centerX * w, dy = (py as number) - spec.centerY * h;
    const distance = Math.hypot(dx, dy), reach = 230;
    const force = distance < reach ? Math.pow((reach - distance) / reach, 1.5) : 0;
    return ((py as number) / h - .5) * spec.depth * .34 + (distance > 0 ? -(dy / distance) * 17 * force : 0);
  });

  return (
    <motion.div className="app-floating-object" data-object-index={index}
      style={{ width: spec.size, height: spec.size, top: spec.top, bottom: spec.bottom, left: spec.left, right: spec.right, x, y, opacity: spec.opacity }}>
      <motion.img src={`${import.meta.env.BASE_URL}3d/${spec.file}`} alt="" draggable={false} loading="lazy"
        animate={animationControls} />
    </motion.div>
  );
}

export function FloatingObjects() {
  const reduceMotion = useReducedMotion();
  const [isPageVisible, setIsPageVisible] = useState(true);

  useEffect(() => {
    const syncVisibility = () => setIsPageVisible(document.visibilityState !== "hidden");
    syncVisibility();
    document.addEventListener("visibilitychange", syncVisibility);
    return () => document.removeEventListener("visibilitychange", syncVisibility);
  }, []);
  const pointerX = useSpring(-10000, { stiffness: 75, damping: 26, mass: .8 });
  const pointerY = useSpring(-10000, { stiffness: 75, damping: 26, mass: .8 });
  const viewportWidth = useMotionValue(0), viewportHeight = useMotionValue(0);

  useEffect(() => {
    const syncViewport = () => { viewportWidth.set(window.innerWidth); viewportHeight.set(window.innerHeight); };
    syncViewport();
    const handlePointerMove = (event: PointerEvent) => {
      if (reduceMotion || event.pointerType === "touch") return;
      pointerX.set(event.clientX); pointerY.set(event.clientY);
      const target = event.target instanceof Element ? event.target.closest<HTMLElement>(MORPH_SELECTOR) : null;
      if (!target) return;
      const rect = target.getBoundingClientRect();
      const x = (event.clientX - rect.left) / Math.max(1, rect.width);
      const y = (event.clientY - rect.top) / Math.max(1, rect.height);
      target.style.setProperty("--mx", `${event.clientX - rect.left}px`);
      target.style.setProperty("--my", `${event.clientY - rect.top}px`);
      target.style.setProperty("--sugar-light-x", `${(x * 100).toFixed(1)}%`);
      target.style.setProperty("--sugar-light-y", `${(y * 100).toFixed(1)}%`);
      target.style.setProperty("--sugar-tilt-x", `${((x - .5) * 4.2).toFixed(2)}deg`);
      target.style.setProperty("--sugar-tilt-y", `${((.5 - y) * 4.2).toFixed(2)}deg`);
    };
    const releasePointer = () => { pointerX.set(-10000); pointerY.set(-10000); };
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

  return <div className="app-floating-objects" aria-hidden="true">
    {floatingObjects.map((spec, index) => <FloatingObject key={spec.file} spec={spec} index={index}
      pointerX={pointerX} pointerY={pointerY} viewportWidth={viewportWidth} viewportHeight={viewportHeight}
      reduceMotion={reduceMotion} isPageVisible={isPageVisible} />)}
  </div>;
}
