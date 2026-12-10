import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { useTelegram } from "@/context/TelegramContext";
import { getGetMeQueryKey } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { Zap, X, Gift, Flame, AlertCircle, CheckCircle2, Star } from "lucide-react";

interface WeekDay {
  dayOffset: number;
  credits: number;
  isBonusDay: boolean;
  claimed: boolean;
  isToday: boolean;
}

interface MilestoneInfo {
  targetDays: number;
  daysLeft: number;
  creditsBonus: number;
  label: string;
  hasGift: boolean;
  emoji: string;
}

interface StreakData {
  streakDays: number;
  lastLoginDate: string | null;
  canClaimToday: boolean;
  streakWillReset: boolean;
  nextRewardCredits: number;
  isWeeklyBonus: boolean;
  isMonthlyBonus: boolean;
  weekSchedule: WeekDay[];
  nextMilestone: MilestoneInfo | null;
}

interface StreakClaimModalProps {
  onClose: () => void;
  onClaimed: (data: { rewardCredits: number; streakDays: number; isWeeklyBonus: boolean; isMonthlyBonus: boolean; milestoneGift: { itemName: string; emoji: string } | null; streakReset: boolean }) => void;
}

export function StreakClaimModal({ onClose, onClaimed }: StreakClaimModalProps) {
  const { t } = useTranslation();
  const { haptic } = useTelegram();
  const qc = useQueryClient();
  const { toast } = useToast();
  const [claiming, setClaiming] = useState(false);
  const [claimed, setClaimed] = useState(false);

  const { data: streak, isLoading } = useQuery<StreakData>({
    queryKey: ["streak"],
    queryFn: () => fetch(`${import.meta.env.BASE_URL}api/users/me/streak`).then((r) => r.json()),
    staleTime: 30_000,
  });

  const handleClaim = async () => {
    if (!streak?.canClaimToday || claiming) return;
    haptic("medium");
    setClaiming(true);
    try {
      const res = await fetch(`${import.meta.env.BASE_URL}api/users/me/streak/claim`, { method: "POST" });
      if (!res.ok) throw new Error("Already claimed");
      const data = await res.json();
      haptic("heavy");
      setClaimed(true);
      qc.invalidateQueries({ queryKey: ["streak"] });
      qc.invalidateQueries({ queryKey: getGetMeQueryKey() });
      onClaimed(data);
      setTimeout(() => onClose(), 2000);
    } catch {
      toast({ variant: "destructive", title: "Already claimed today" });
      onClose();
    } finally {
      setClaiming(false);
    }
  };

  if (isLoading || !streak) return null;

  const schedule = streak.weekSchedule ?? [];
  const isSpecial = streak.isWeeklyBonus || streak.isMonthlyBonus;
  const wasReset = streak.streakWillReset && streak.streakDays > 0;
  const displayStreakDays = streak.canClaimToday
    ? (streak.streakWillReset ? 1 : streak.streakDays + 1)
    : streak.streakDays;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[200] flex items-end justify-center sm:items-center"
      style={{ background: "rgba(0,0,0,0.82)", backdropFilter: "none" }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ y: 8, opacity: 0 }}
        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-sm mx-4 mb-4 sm:mb-0 rounded-3xl overflow-hidden"
        style={{ background: "#242426", border: "0", boxShadow: "none" }}
      >
        {/* Dismiss button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 w-8 h-8 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 transition-colors"
        >
          <X className="w-4 h-4 text-white/60" />
        </button>

        <div className="h-px w-full" style={{ background: "#38383b" }} />

        <div className="p-5 space-y-5">
          {/* Header */}
          <div className="text-center space-y-1 pr-6">
            <Flame size={24} strokeWidth={1.5} className="mx-auto text-muted-foreground" />
            <h2 className="font-serif font-bold text-xl text-white mt-2">
              {t("streak.modal_title")}
            </h2>
            <p className="text-sm text-white/50">
              {displayStreakDays > 1
                ? t("streak.active", { count: displayStreakDays })
                : t("streak.start")}
            </p>
          </div>

          {/* Streak reset notice */}
          {wasReset && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex items-center gap-2 px-3 py-2 rounded-xl"
              style={{ background: "#303033", border: "0" }}
            >
              <AlertCircle size={16} strokeWidth={1.5} className="flex-shrink-0 text-muted-foreground" />
              <p className="text-[11px] text-muted-foreground leading-snug">
                {t("streak.broken_reset", { count: streak.streakDays })}
              </p>
            </motion.div>
          )}

          {/* 7-day schedule track */}
          <div className="relative">
            {/* Connecting line */}
            <div className="absolute top-5 left-5 right-5 h-0.5" style={{ background: "rgba(255,255,255,0.1)" }}>
              <div
                className="absolute inset-y-0 left-0 h-full"
                style={{
                  width: "100%",
                  transform: `scaleX(${schedule.filter(d => d.claimed || d.isToday).length / 7})`,
                  transformOrigin: "left center",
                  background: "#a4a4a8",
                }}
              />
            </div>

            <div className="flex justify-between relative">
              {schedule.map((day, i) => {
                const isCurrent = day.isToday;
                const isClaimed = day.claimed || (claimed && isCurrent);
                const isFuture = !day.claimed && !day.isToday;

                return (
                  <div key={i} className="flex flex-col items-center gap-1.5">
                    <div
                      className="relative w-10 h-10 rounded-lg flex items-center justify-center text-xs font-medium"
                      style={{ background: isClaimed || isCurrent ? "#e4e4e6" : "#353537", color: isClaimed || isCurrent ? "#111" : "#a4a4a8", border: "0", boxShadow: "none", opacity: isFuture ? 0.55 : 1 }}
                    >
                      {isClaimed ? (
                        <CheckCircle2 size={17} strokeWidth={1.5} />
                      ) : (
                        <span>{day.credits}</span>
                      )}
                    </div>

                    <div className="text-center">
                      <div className="text-[9px] text-muted-foreground">
                        {day.isBonusDay ? <Star size={11} className="mx-auto" strokeWidth={1.5} /> : <Zap className="w-2 h-2 mx-auto" strokeWidth={1.5} />}
                      </div>
                      <div className={`text-[9px] leading-tight ${isCurrent ? "text-white/80" : "text-white/30"}`}>
                        {t("streak.day_n", { n: day.dayOffset })}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Claimed animation */}
          <AnimatePresence>
            {claimed && (
              <motion.div
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0, opacity: 0 }}
                className="text-center space-y-1"
              >
                <CheckCircle2 size={26} className="mx-auto text-muted-foreground" strokeWidth={1.5} />
                <p className="font-serif font-bold text-white">{t("streak.claimed_success", { count: streak.nextRewardCredits })}</p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Next milestone hint */}
          {!claimed && streak.nextMilestone && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="flex items-center gap-2 px-3 py-2 rounded-xl"
              style={{ background: "#303033", border: "0" }}
            >
              {streak.nextMilestone.hasGift ? <Gift size={16} strokeWidth={1.5} className="text-muted-foreground" /> : <Star size={16} strokeWidth={1.5} className="text-muted-foreground" />}
              <div className="flex-1">
                <p className="text-[11px] text-muted-foreground">{t("streak.next_milestone")}</p>
                <p className="text-xs text-white/70 font-medium">
                  {streak.nextMilestone.label} — {t("streak.days_left", { count: streak.nextMilestone.daysLeft })}
                  {streak.nextMilestone.hasGift && <Gift size={12} className="inline ml-1" strokeWidth={1.5} />}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs font-medium text-muted-foreground">+{streak.nextMilestone.creditsBonus} credits</p>
              </div>
            </motion.div>
          )}

          {/* Claim button */}
          {!claimed && (
            <motion.button
              whileTap={{ scale: 0.98 }}
              onClick={handleClaim}
              disabled={claiming || !streak.canClaimToday}
              className="w-full py-3 rounded-lg font-medium text-base text-[#111] flex items-center justify-center gap-2 transition-colors"
              style={{ background: "#e4e4e6", color: "#111", border: "0", boxShadow: "none", opacity: (!streak.canClaimToday || claiming) ? 0.6 : 1 }}
            >
              {claiming ? (
                <div className="w-2 h-2 rounded-full bg-[#77777d]" />
              ) : !streak.canClaimToday ? (
                <>{t("streak.already_claimed")}</>
              ) : (
                <>
                  {isSpecial && <Star size={16} strokeWidth={1.5} />}
                  {t("streak.claim", { count: streak.nextRewardCredits })}
                  {isSpecial && <span className="text-xs opacity-70">{streak.isMonthlyBonus ? t("streak.monthly_bonus") : t("streak.weekly_bonus")}</span>}
                </>
              )}
            </motion.button>
          )}

          {/* Dismiss link */}
          {!claimed && (
            <button
              onClick={onClose}
              className="w-full text-center text-xs text-white/25 hover:text-white/40 transition-colors py-1"
            >
              {t("streak.not_now")}
            </button>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
