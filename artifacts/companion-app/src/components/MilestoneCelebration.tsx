import { motion, AnimatePresence } from "framer-motion";
import { useTranslation } from "react-i18next";
import { Award, Gift, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTelegram } from "@/context/TelegramContext";

interface MilestoneCelebrationProps {
  milestone: number;
  companionName: string;
  companionAvatar: string;
  rewardCredits: number;
  onClose: () => void;
}

export function MilestoneCelebration({ milestone, companionName, companionAvatar, rewardCredits, onClose }: MilestoneCelebrationProps) {
  const { t } = useTranslation();
  const { haptic } = useTelegram();
  const handleClose = () => { haptic("light"); onClose(); };

  return (
    <AnimatePresence>
      <motion.div
        key="milestone-overlay"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[9999] flex items-center justify-center px-5"
        style={{ background: "rgba(0,0,0,.82)" }}
        onClick={handleClose}
      >
        <motion.section
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, y: 8 }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-[360px] rounded-2xl p-6 text-center"
          style={{ background: "#242426", border: "0", boxShadow: "none" }}
          onClick={(event) => event.stopPropagation()}
        >
          <div className="mx-auto mb-4 flex h-9 w-9 items-center justify-center rounded-lg" style={{ background: "#353537" }}>
            <Award size={20} strokeWidth={1.5} className="text-[#c9c9cd]" />
          </div>
          <img src={companionAvatar} alt={companionName} className="mx-auto mb-4 h-20 w-20 rounded-full object-cover" />
          <p className="mb-2 text-xs text-muted-foreground">Milestone {milestone}</p>
          <h2 className="mb-2 text-xl font-medium">{t("milestone.unlocked")}</h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {t(`milestone.messages.${milestone}` as any, { defaultValue: "A special bond moment with " + companionName })}
          </p>
          {rewardCredits > 0 && (
            <div className="mt-5 flex items-center justify-center gap-2 rounded-lg px-4 py-3" style={{ background: "#303033" }}>
              <Gift size={16} strokeWidth={1.5} className="text-muted-foreground" />
              <span className="text-sm">{t("milestone.reward_earned", { count: rewardCredits })}</span>
            </div>
          )}
          <Button onClick={handleClose} className="mt-6 h-11 w-full rounded-lg font-medium" style={{ background: "#e4e4e6", color: "#111", border: "0", boxShadow: "none" }}>
            <Heart size={16} strokeWidth={1.5} className="mr-2" />
            {t("milestone.dismiss")}
          </Button>
        </motion.section>
      </motion.div>
    </AnimatePresence>
  );
}
