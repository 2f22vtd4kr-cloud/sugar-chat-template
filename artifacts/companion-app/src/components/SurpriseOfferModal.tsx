import { motion } from "framer-motion";
import { X, Zap, Star, Gift } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useTelegram } from "@/context/TelegramContext";
import { useLocation } from "wouter";

interface SurpriseOfferModalProps {
  trigger: "streak_milestone" | "streak_reset" | "low_credits";
  streakDays?: number;
  onClose: () => void;
}

const OFFER_PACKAGES = [
  { id: "starter", credits: 50, stars: 49, label: "Starter", badge: null },
  { id: "boost", credits: 150, stars: 99, label: "Boost", badge: "Best value" },
  { id: "mega", credits: 350, stars: 199, label: "Mega pack", badge: "+40% bonus" },
];

export function SurpriseOfferModal({ trigger, streakDays, onClose }: SurpriseOfferModalProps) {
  const { t } = useTranslation();
  const { haptic } = useTelegram();
  const [, navigate] = useLocation();
  const heading = trigger === "streak_milestone"
    ? t("surprise.title_milestone", { days: streakDays })
    : trigger === "streak_reset" ? t("surprise.title_reset") : t("surprise.title_default");
  const subtitle = trigger === "streak_milestone"
    ? t("surprise.sub_milestone")
    : trigger === "streak_reset" ? t("surprise.sub_reset") : t("surprise.sub_default");
  const handleBuy = () => { haptic("medium"); onClose(); navigate("/shop"); };

  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-[210] flex items-end justify-center sm:items-center px-4"
      style={{ background: "rgba(0,0,0,.82)" }}
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}
    >
      <motion.section
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        className="relative mb-4 w-full max-w-sm overflow-hidden rounded-2xl p-5 sm:mb-0"
        style={{ background: "#242426", border: "0", boxShadow: "none" }}
        onClick={(event) => event.stopPropagation()}
      >
        <button onClick={onClose} aria-label="Close offer" className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground">
          <X size={17} strokeWidth={1.5} />
        </button>
        <div className="mb-5 pr-8">
          <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg" style={{ background: "#353537" }}>
            <Gift size={19} strokeWidth={1.5} className="text-muted-foreground" />
          </div>
          <h2 className="text-xl font-medium">{heading}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
        </div>
        <div className="space-y-2">
          {OFFER_PACKAGES.map((pkg) => (
            <button key={pkg.id} onClick={handleBuy} className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left transition-colors" style={{ background: "#303033", border: "0" }}>
              <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg" style={{ background: "#3a3a3d" }}>
                <Zap size={17} strokeWidth={1.5} className="text-muted-foreground" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-medium">{pkg.credits} credits</span>
                <span className="block text-xs text-muted-foreground">{pkg.label}{pkg.badge ? ` · ${pkg.badge}` : ""}</span>
              </span>
              <span className="flex items-center gap-1 text-sm font-medium"><Star size={14} strokeWidth={1.5} />{pkg.stars}</span>
            </button>
          ))}
        </div>
        <button onClick={handleBuy} className="mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-lg font-medium text-[#111]" style={{ background: "#e4e4e6", border: "0" }}>
          <Star size={16} strokeWidth={1.5} />{t("surprise.cta")}
        </button>
        <button onClick={onClose} className="mt-3 w-full py-2 text-center text-xs text-muted-foreground">{t("surprise.dismiss")}</button>
      </motion.section>
    </motion.div>
  );
}
