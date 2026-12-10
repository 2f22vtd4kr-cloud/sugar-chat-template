import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { useTelegram } from "@/context/TelegramContext";
import { getGetMeQueryKey } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { Flame, Coins, CheckCircle2 } from "lucide-react";

interface StreakData {
  streakDays: number;
  lastLoginDate: string | null;
  canClaimToday: boolean;
  streakWillReset: boolean;
  nextRewardCredits: number;
  isWeeklyBonus: boolean;
  isMonthlyBonus: boolean;
}

export function StreakBanner() {
  const { t } = useTranslation();
  const { haptic } = useTelegram();
  const qc = useQueryClient();
  const { toast } = useToast();
  const [claiming, setClaiming] = useState(false);
  const [justClaimed, setJustClaimed] = useState(false);

  const { data: streak, isLoading } = useQuery<StreakData>({
    queryKey: ["streak"],
    queryFn: () => fetch(`${import.meta.env.BASE_URL}api/users/me/streak`).then((r) => r.json()),
    staleTime: 60_000,
  });

  if (isLoading || !streak) return null;

  const handleClaim = async () => {
    if (!streak.canClaimToday || claiming) return;
    haptic("medium");
    setClaiming(true);
    try {
      const res = await fetch(`${import.meta.env.BASE_URL}api/users/me/streak/claim`, { method: "POST" });
      if (!res.ok) throw new Error("Already claimed");
      const data = await res.json();
      haptic("heavy");
      setJustClaimed(true);
      qc.invalidateQueries({ queryKey: ["streak"] });
      qc.invalidateQueries({ queryKey: getGetMeQueryKey() });
      const label = data.isMonthlyBonus ? t("streak.monthly_bonus") : data.isWeeklyBonus ? t("streak.weekly_bonus") : `Day ${data.streakDays}`;
      toast({ title: label, description: `+${data.rewardCredits} credits added to your balance` });
      setTimeout(() => setJustClaimed(false), 3000);
    } catch {
      toast({ variant: "destructive", title: "Already claimed today" });
    } finally {
      setClaiming(false);
    }
  };

  const isSpecial = streak.isWeeklyBonus || streak.isMonthlyBonus;
  const displayDays = streak.canClaimToday
    ? (streak.streakWillReset ? 1 : streak.streakDays + 1)
    : streak.streakDays;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1], delay: 0.1 }}
      className="relative rounded-2xl overflow-hidden"
      style={{ background: "#242426", border: "0", boxShadow: "none" }}
    >

      <div className="relative flex items-center gap-3 px-4 py-3">
        <Flame className="flex-shrink-0 text-muted-foreground" size={20} strokeWidth={1.5} />

        {/* Text */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="font-medium text-sm text-foreground">
              {displayDays > 0
                ? t("streak.active", { count: displayDays })
                : t("streak.start")}
            </span>
            {isSpecial && streak.canClaimToday && (
              <span className="text-xs text-muted-foreground">
                {streak.isMonthlyBonus ? t("streak.monthly_bonus") : t("streak.weekly_bonus")}
              </span>
            )}
          </div>
          <p className="text-[11px] text-muted-foreground mt-0.5">
            {streak.canClaimToday && !justClaimed
              ? `Claim +${streak.nextRewardCredits} credits`
              : t("streak.claimed")}
          </p>
        </div>

        {/* Claim button */}
        <AnimatePresence mode="wait">
          {streak.canClaimToday && !justClaimed ? (
            <motion.button
              key="claim"
              onClick={handleClaim}
              disabled={claiming}
              whileTap={{ scale: 0.98 }}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="flex-shrink-0 flex items-center gap-1.5 px-3 py-2 rounded-lg font-medium text-xs text-[#111] transition-colors"
              style={{ background: "#e4e4e6", border: "0", boxShadow: "none", opacity: claiming ? 0.7 : 1 }}
            >
              {claiming ? (
                <span className="w-2 h-2 rounded-full bg-[#77777d]" />
              ) : (
                <>
                  <Coins className="w-3 h-3" />
                  {t("streak.claim", { count: streak.nextRewardCredits })}
                </>
              )}
            </motion.button>
          ) : justClaimed ? (
            <motion.div
              key="claimed"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="text-muted-foreground"
            >
              <CheckCircle2 size={20} strokeWidth={1.5} />
            </motion.div>
          ) : (
            <motion.div key="done" initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              className="text-[10px] text-muted-foreground/60 text-right">
              <Flame className="w-4 h-4 mx-auto text-muted-foreground" />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
