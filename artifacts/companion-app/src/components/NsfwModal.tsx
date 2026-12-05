import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import {
  motion,
  useAnimationFrame,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";

interface NsfwModalProps {
  onConfirm: () => Promise<void>;
  onDecline: () => void;
}

const SILHOUETTE = `${import.meta.env.BASE_URL}age-gate/silhouette.jpg`;
const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Opening age gate — a silhouette behind crimson reeded glass.
 * Layers move at different depths (silhouette → light → flutes → type → glass
 * capsule) following the pointer / device tilt, with an idle drift when untouched.
 */
export function NsfwModal({ onConfirm }: NsfwModalProps) {
  const reduce = useReducedMotion();
  const [phase, setPhase] = useState<"idle" | "leaving">("idle");
  const lastInput = useRef(0);

  // Normalised pointer position, -1 … 1
  const tx = useMotionValue(0);
  const ty = useMotionValue(0);
  const nx = useSpring(tx, { stiffness: 60, damping: 18, mass: 0.8 });
  const ny = useSpring(ty, { stiffness: 60, damping: 18, mass: 0.8 });

  // Idle drift so the glass always feels alive
  useAnimationFrame((t) => {
    if (reduce) return;
    if (performance.now() - lastInput.current < 2600) return;
    const s = t / 1000;
    tx.set(Math.sin(s * 0.42) * 0.55);
    ty.set(Math.cos(s * 0.31) * 0.35);
  });

  // Device tilt (Android / desktop browsers that expose it without a prompt)
  useEffect(() => {
    if (reduce) return;
    const onTilt = (e: DeviceOrientationEvent) => {
      if (e.gamma == null || e.beta == null) return;
      lastInput.current = performance.now();
      tx.set(Math.max(-1, Math.min(1, e.gamma / 25)));
      ty.set(Math.max(-1, Math.min(1, (e.beta - 45) / 25)));
    };
    window.addEventListener("deviceorientation", onTilt);
    return () => window.removeEventListener("deviceorientation", onTilt);
  }, [reduce, tx, ty]);

  const onPointer = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (reduce) return;
    const r = e.currentTarget.getBoundingClientRect();
    lastInput.current = performance.now();
    tx.set(((e.clientX - r.left) / r.width) * 2 - 1);
    ty.set(((e.clientY - r.top) / r.height) * 2 - 1);
  };

  // Depth layers
  const bgX = useTransform(nx, (v) => v * -14);
  const bgY = useTransform(ny, (v) => v * -10);
  const fluteX = useTransform(nx, (v) => v * 9);
  const typeX = useTransform(nx, (v) => v * 7);
  const typeY = useTransform(ny, (v) => v * 5);
  const rotY = useTransform(nx, (v) => v * 9);
  const rotX = useTransform(ny, (v) => v * -6);
  const lightX = useTransform(nx, (v) => `${50 + v * 38}%`);
  const lightY = useTransform(ny, (v) => `${46 + v * 30}%`);
  const sheen = useTransform(nx, (v) => `${50 - v * 60}%`);
  const lightBg = useMotionTemplate`radial-gradient(38% 26% at ${lightX} ${lightY}, rgba(255,92,72,0.55), rgba(255,20,40,0.18) 45%, transparent 75%)`;
  const capsuleLight = useMotionTemplate`radial-gradient(120% 140% at ${sheen} -20%, rgba(255,255,255,0.55), rgba(255,255,255,0.08) 42%, transparent 70%)`;

  const handleYes = async () => {
    if (phase !== "idle") return;
    setPhase("leaving");
    (window as any).Telegram?.WebApp?.HapticFeedback?.impactOccurred?.("soft");
    await new Promise((r) => setTimeout(r, reduce ? 0 : 900));
    try {
      await onConfirm();
    } catch {
      setPhase("idle");
    }
  };

  const leaving = phase === "leaving";

  return (
    <div className="age-gate fixed inset-0 z-[9999] overflow-hidden bg-[#0b0000]">
      {/* Out-of-stage fill (wide screens): same scene, softly diffused */}
      <div
        aria-hidden
        className="absolute inset-0 scale-110"
        style={{
          backgroundImage: `url(${SILHOUETTE})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          filter: "blur(40px) brightness(0.45) saturate(1.2)",
        }}
      />

      <motion.div
        className="age-gate__stage"
        onPointerMove={onPointer}
        onPointerDown={onPointer}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6 }}
      >
        {/* 1 · Silhouette behind the glass */}
        <motion.div
          aria-hidden
          className="absolute -inset-[4%]"
          style={{ x: bgX, y: bgY }}
          initial={reduce ? false : { scale: 1.18, filter: "blur(22px) brightness(0.3)" }}
          animate={
            leaving
              ? { scale: 1.32, filter: "blur(18px) brightness(1.9)", opacity: 0 }
              : { scale: 1, filter: "blur(0px) brightness(1)", opacity: 1 }
          }
          transition={{ duration: leaving ? 0.9 : 2.2, ease: EASE }}
        >
          <div
            className={reduce ? "absolute inset-0" : "absolute inset-0 age-gate__breathe"}
            style={{
              backgroundImage: `url(${SILHOUETTE})`,
              backgroundSize: "cover",
              backgroundPosition: "center",
            }}
          />
        </motion.div>

        {/* 2 · Light source bleeding through the reeds — follows the finger */}
        <motion.div
          aria-hidden
          className="absolute inset-0 age-gate__flute-mask"
          style={{ background: lightBg, mixBlendMode: "screen" }}
          animate={{ opacity: leaving ? 1 : 0.9 }}
        />

        {/* 3 · Front reeded glass: ridges, specular sweep, depth */}
        <motion.div aria-hidden className="absolute -inset-x-6 inset-y-0" style={{ x: fluteX }}>
          <div className="absolute inset-0 age-gate__flutes" />
          {!reduce && <div className="absolute inset-0 age-gate__sweep" />}
        </motion.div>

        {/* Vignette, flooded glass depth & grain */}
        <div aria-hidden className="absolute inset-0 age-gate__vignette" />
        <motion.div
          aria-hidden
          className="absolute inset-0 pointer-events-none"
          style={{ background: "radial-gradient(circle at 50% 76%, rgba(255,70,60,0.9), rgba(200,0,20,0.6) 40%, transparent 75%)", mixBlendMode: "screen" }}
          initial={{ opacity: 0 }}
          animate={{ opacity: leaving ? 1 : 0 }}
          transition={{ duration: 0.7, ease: EASE }}
        />
        <div aria-hidden className="absolute inset-0 age-gate__grain" />

        {/* 4 · Type */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none" style={{ perspective: 900 }}>
          <motion.h1
            className="age-gate__type"
            style={{ x: typeX, y: typeY, rotateX: rotX, rotateY: rotY, transformStyle: "preserve-3d" }}
            animate={leaving ? { scale: 1.1, opacity: 0, filter: "blur(14px)" } : { scale: 1, opacity: 1, filter: "blur(0px)" }}
            transition={{ duration: 0.7, ease: EASE }}
          >
            {["ARE", "YOU"].map((w, i) => (
              <motion.span
                key={w}
                className="age-gate__line age-gate__line--sm"
                initial={reduce ? false : { y: 40, opacity: 0, filter: "blur(16px)" }}
                animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
                transition={{ duration: 1.1, delay: 0.7 + i * 0.12, ease: EASE }}
              >
                {w}
              </motion.span>
            ))}
            <motion.span
              className="age-gate__line age-gate__line--lg"
              initial={reduce ? false : { y: 60, opacity: 0, scale: 0.92, filter: "blur(22px)" }}
              animate={{ y: 0, opacity: 1, scale: 1, filter: "blur(0px)" }}
              transition={{ duration: 1.3, delay: 0.98, ease: EASE }}
              style={{ z: 40 }}
            >
              18+?
            </motion.span>
          </motion.h1>
        </div>

        {/* 5 · YES — liquid glass capsule */}
        <motion.button
          type="button"
          onClick={handleYes}
          disabled={leaving}
          className="age-gate__yes"
          initial={reduce ? false : { opacity: 0, y: 24, filter: "blur(10px)" }}
          animate={leaving ? { opacity: 0, scale: 1.25, filter: "blur(8px)" } : { opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
          transition={leaving ? { duration: 0.6, ease: EASE } : { duration: 1, delay: 1.6, ease: EASE }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.92 }}
          style={{ x: typeX }}
        >
          <motion.span aria-hidden className="age-gate__yes-light" style={{ background: capsuleLight }} />
          <span className="relative">YES</span>
        </motion.button>
      </motion.div>
    </div>
  );
}
