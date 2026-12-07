import { motion, AnimatePresence } from "framer-motion";
import { useTranslation } from "react-i18next";
import { Heart, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTelegram } from "@/context/TelegramContext";

interface MilestoneCelebrationProps {
  milestone: number;
  companionName: string;
  companionAvatar: string;
  rewardCredits: number;
  onClose: () => void;
}

const MILESTONE_COLORS: Record<number, { primary: string; secondary: string; glow: string }> = {
  25: { primary: "#ededed", secondary: "#c9c9ce", glow: "transparent" },
  50: { primary: "#ededed", secondary: "#c9c9ce", glow: "transparent" },
  75: { primary: "#ededed", secondary: "#c9c9ce", glow: "transparent" },
  100: { primary: "#ededed", secondary: "#c9c9ce", glow: "transparent" },
};



export function MilestoneCelebration({ milestone, companionName, companionAvatar, rewardCredits, onClose }: MilestoneCelebrationProps) {
  const { t } = useTranslation();
  const { haptic } = useTelegram();
  const colors = MILESTONE_COLORS[milestone] ?? MILESTONE_COLORS[25];

  const handleClose = () => {
    haptic("heavy");
    onClose();
  };

  return (
    <AnimatePresence>
      <motion.div
        key="milestone-overlay"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[9999] flex items-center justify-center"
        style={{ background: "rgba(4,1,2,0.92)" }}
        onClick={handleClose}
      >
        {/* Main card */}
        <motion.div
          initial={{ scale: 0.7, y: 40, opacity: 0 }}
          animate={{ scale: 1, y: 0, opacity: 1 }}
          exit={{ scale: 0.85, opacity: 0 }}
          transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1], delay: 0.15 }}
          className="glass-card rounded-3xl p-7 max-w-[320px] w-full mx-6 text-center space-y-5 relative overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Background glow blob */}
          <div className="absolute inset-0 pointer-events-none"
            style={{ background: "#1c1c1e", opacity: 0 }} />

          {/* Level badge */}
          <motion.div
            initial={{ scale: 0, rotate: -15 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
            className="mx-auto w-fit px-4 py-1 rounded-full text-xs font-bold uppercase tracking-widest"
            style={{ background: "#ededed", color: "#111", boxShadow: "none" }}
          >
            {t("milestone.level", { level: milestone })}
          </motion.div>

          {/* Companion avatar with pulsing ring */}
          <div className="relative mx-auto w-24 h-24">
            <div className="absolute inset-0 rounded-full border border-white/12" />
            <img
              src={companionAvatar}
              alt={companionName}
              className="w-24 h-24 rounded-full object-cover border-3 relative z-10"
              style={{ border: `3px solid ${colors.primary}`, boxShadow: `0 0 24px ${colors.glow}` }}
            />
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1], delay: 0.4 }}
              className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full flex items-center justify-center z-20"
              style={{ background: `linear-gradient(135deg, ${colors.primary}, ${colors.secondary})` }}
            >
              <Heart className="w-4 h-4 text-white fill-white" />
            </motion.div>
          </div>

          {/* Title */}
          <div className="space-y-1.5">
            <motion.h2
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="text-xl font-serif font-bold"
              style={{ color: colors.secondary }}
            >
              {t("milestone.unlocked")}
            </motion.h2>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.65 }}
              className="text-sm text-muted-foreground leading-relaxed px-2"
            >
              {t(`milestone.messages.${milestone}` as any, { defaultValue: "A special bond moment with " + companionName })}
            </motion.p>
          </div>

          {/* Reward */}
          {rewardCredits > 0 && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.5, duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-2xl"
              style={{ background: `linear-gradient(135deg, ${colors.primary}22, ${colors.secondary}15)`, border: `1px solid ${colors.primary}40` }}
            >
              <Sparkles className="w-4 h-4" style={{ color: colors.secondary }} />
              <span className="font-serif font-bold text-base" style={{ color: colors.secondary }}>
                {t("milestone.reward_earned", { count: rewardCredits })}
              </span>
            </motion.div>
          )}

          <div className="h-px w-full" style={{ background: "rgba(255,255,255,0.08)" }} />

          <Button
            onClick={handleClose}
            className="w-full h-12 rounded-2xl font-semibold text-base"
            style={{ background: `linear-gradient(135deg, ${colors.primary}, ${colors.secondary})`, boxShadow: `0 0 20px ${colors.glow}` }}
          >
            {t("milestone.dismiss")}
          </Button>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
