import { useEffect } from "react";
import { motion } from "framer-motion";
import { useTelegram } from "@/context/TelegramContext";
import { useLocation } from "wouter";
import { ChevronRight, Zap } from "lucide-react";
import { useTranslation } from "react-i18next";
import { companionPortraitUrl } from "@/lib/artwork";

interface OnboardingProps {
  onComplete: () => void;
  onDismiss: () => void;
}

export default function Onboarding({ onComplete, onDismiss }: OnboardingProps) {
  const { haptic } = useTelegram();
  const [, navigate] = useLocation();

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onDismiss();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onDismiss]);

  const startConversation = () => {
    haptic("medium");
    onComplete();
    navigate("/conversations/vivienne-sterling");
  };

  return (
    <motion.div
      className="vivienne-offer-overlay"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={(event) => { if (event.target === event.currentTarget) onDismiss(); }}
    >
      <motion.section
        className="vivienne-offer-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="vivienne-offer-title"
        initial={{ opacity: 0, y: 18, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="vivienne-offer-portrait">
          <img src={companionPortraitUrl("vivienne-sterling")} alt="Vivienne Sterling" />
          <button type="button" className="vivienne-offer-close" onClick={onDismiss} aria-label="Close Vivienne introduction"><X size={21} strokeWidth={1.8} /></button>
          <span className="vivienne-offer-kicker">A private invitation</span>
        </div>
        <div className="vivienne-offer-copy">
          <h1 id="vivienne-offer-title">Meet Vivienne Sterling</h1>
          <p>An art patron, a guarded private collection, and a story waiting for the right person to uncover it. Your first conversation begins at Sterling House.</p>
          <button type="button" onClick={startConversation} className="vivienne-offer-cta">
            <span>Meet Vivienne</span><ChevronRight size={18} strokeWidth={1.7} />
          </button>
        </div>
      </motion.section>
    </motion.div>
  );
}\n