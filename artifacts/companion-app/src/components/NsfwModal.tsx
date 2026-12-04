import { motion } from "framer-motion";
import { useState } from "react";
import { FlutedGlass } from "@/components/age-gate/FlutedGlass";

interface NsfwModalProps {
  onConfirm: () => Promise<void>;
  onDecline?: () => void;
}

export function NsfwModal({ onConfirm }: NsfwModalProps) {
  const [loading, setLoading] = useState(false);
  const [glAvailable, setGlAvailable] = useState(true);

  const handleConfirm = async () => {
    setLoading(true);
    try {
      await onConfirm();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[9999] overflow-hidden"
      style={{ background: "#120205", ["--px" as string]: 0, ["--py" as string]: 0 }}
    >
      {glAvailable ? (
        <FlutedGlass className="absolute inset-0 w-full h-full" onUnsupported={() => setGlAvailable(false)} />
      ) : (
        <div
          className="absolute inset-0"
          style={{
            background:
              "repeating-linear-gradient(90deg, rgba(0,0,0,0.35) 0 2px, rgba(255,120,110,0.06) 6px, rgba(0,0,0,0) 14px, rgba(0,0,0,0.3) 20px), radial-gradient(ellipse at 55% 50%, #8a1414 0%, #3a0509 55%, #120205 100%)",
          }}
        />
      )}

      <div
        className="relative h-full flex flex-col items-center justify-between px-8 pt-[30vh] pb-16 text-center"
        style={{ transform: "translate3d(calc(var(--px) * -8px), calc(var(--py) * 6px), 0)" }}
      >
        <motion.h1
          initial={{ opacity: 0, y: 24, filter: "blur(12px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 0.9, ease: [0.2, 0.8, 0.2, 1] }}
          className="font-black uppercase leading-[0.85] text-[#fdf3ef]"
          style={{ textShadow: "0 12px 40px rgba(0,0,0,0.45)" }}
        >
          <span className="block text-6xl tracking-tight">Are you</span>
          <span className="block text-[7.5rem] tracking-tighter">18+?</span>
        </motion.h1>

        <motion.button
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.7 }}
          whileTap={{ scale: 0.97 }}
          onClick={handleConfirm}
          disabled={loading}
          className="w-full max-w-sm h-16 rounded-[1.4rem] text-xl font-black tracking-[0.18em] uppercase text-white disabled:opacity-70"
          style={{
            background: "linear-gradient(180deg, rgba(255,140,130,0.28), rgba(120,10,20,0.35))",
            backdropFilter: "blur(18px) saturate(160%)",
            WebkitBackdropFilter: "blur(18px) saturate(160%)",
            border: "1px solid rgba(255,190,180,0.35)",
            boxShadow:
              "inset 0 1px 0 rgba(255,255,255,0.35), inset 0 -10px 24px rgba(60,0,8,0.45), 0 18px 40px rgba(0,0,0,0.45)",
          }}
        >
          {loading ? "…" : "Yes"}
        </motion.button>
      </div>
    </div>
  );
}
