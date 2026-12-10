import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Flame, Gift, CheckCircle2, Star } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { useTranslation } from "react-i18next";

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

interface MilestoneRecord {
  days: number;
  label: string;
  bonus: number;
  hasGift: boolean;
  emoji: string;
  achieved: boolean;
}

interface StreakData {
  streakDays: number;
  lastLoginDate: string | null;
  canClaimToday: boolean;
  nextRewardCredits: number;
  isWeeklyBonus: boolean;
  isMonthlyBonus: boolean;
  weekSchedule: WeekDay[];
  nextMilestone: MilestoneInfo | null;
  allMilestones: MilestoneRecord[];
}

export function StreakProgressCard() {
  const { t } = useTranslation();

  const { data: streak, isLoading } = useQuery<StreakData>({
    queryKey: ["streak"],
    queryFn: () => fetch(`${import.meta.env.BASE_URL}api/users/me/streak`).then((r) => r.json()),
    staleTime: 60_000,
  });

  if (isLoading || !streak) return null;

  const schedule = streak.weekSchedule ?? [];
  const posInCycle = streak.streakDays % 7;
  const progressPct = streak.nextMilestone
    ? Math.min(100, ((streak.streakDays % streak.nextMilestone.targetDays) / streak.nextMilestone.targetDays) * 100 || (streak.streakDays / streak.nextMilestone.targetDays) * 100)
    : 100;

  // Get last 4 milestones to show (2 achieved, 2 upcoming)
  const visibleMilestones = (streak.allMilestones ?? []).slice(0, 5);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.18 }}
    >
      <Card className="rounded-2xl overflow-hidden border-0" style={{ background: "#242426", boxShadow: "none" }}>
        <CardContent className="p-4 space-y-4">
          {/* Header row */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Flame className="w-4 h-4 text-primary" />
              <p className="text-xs font-medium text-[#a4a4a8]">
                {t("streak.progress_title")}
              </p>
            </div>
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full"
              style={{ background: "#353537", border: "0", boxShadow: "none" }}>
              <span className="font-medium text-sm text-foreground">{streak.streakDays}</span>
              <span className="text-xs text-[#a4a4a8]">{t("streak.days_unit")}</span>
            </div>
          </div>

          {/* 7-day weekly cycle dots */}
          <div>
            <p className="text-xs text-[#a4a4a8] mb-2">{t("streak.this_week")}</p>
            <div className="flex justify-between items-end gap-1">
              {schedule.map((day, i) => {
                const isClaimed = day.claimed;
                const isCurrent = day.isToday;
                const isFuture = !day.claimed && !day.isToday;

                return (
                  <div key={i} className="flex flex-col items-center gap-1 flex-1">
                    <span className="text-[11px] font-medium"
                      style={{ color: isClaimed ? "#d4d4d8" : isCurrent ? "white" : "rgba(255,255,255,0.2)" }}>
                      +{day.credits}
                    </span>
                    <motion.div
                      className="w-full h-2 rounded-full"
                      style={{
                        background: isClaimed
                          ? "#a4a4a8"
                          : isCurrent
                            ? day.isBonusDay ? "#a4a4a8" : "rgba(255,255,255,0.35)"
                            : "rgba(255,255,255,0.07)",
                        boxShadow: "none",
                        border: isCurrent ? "1px solid rgba(255,255,255,0.28)" : "none",
                      }}
                    />
                    <span className="text-[11px] text-[#a4a4a8]">{day.isBonusDay ? <Star size={10} strokeWidth={1.5} /> : day.dayOffset}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Next milestone progress bar */}
          {streak.nextMilestone && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-xs text-[#a4a4a8]">{t("streak.next_milestone")}</p>
                <div className="flex items-center gap-1">
                  {streak.nextMilestone.hasGift ? <Gift size={14} strokeWidth={1.5} className="text-muted-foreground" /> : <Star size={14} strokeWidth={1.5} className="text-muted-foreground" />}
                  <span className="text-xs font-bold text-[#e4e4e6]">{streak.nextMilestone.label}</span>
                </div>
              </div>
              <div className="relative h-2 rounded-full overflow-hidden"
                style={{ background: "#303033" }}>
                <div className="absolute inset-y-0 left-0 rounded-full" style={{ width: `${progressPct}%`, background: "#bfc0c4" }} />
              </div>
              <div className="flex justify-between text-[11px] text-[#a4a4a8]">
                <span>{streak.streakDays} {t("streak.days_unit")}</span>
                <span>
                  {streak.nextMilestone.daysLeft} {t("streak.days_away")}
                  {streak.nextMilestone.hasGift && <Gift size={12} className="inline ml-1" strokeWidth={1.5} />}
                </span>
              </div>
            </div>
          )}

          {/* Milestone checklist */}
          <div>
            <p className="text-xs text-[#a4a4a8] mb-2">{t("streak.milestones")}</p>
            <div className="space-y-1.5">
              {visibleMilestones.map((m, i) => (
                <motion.div
                  key={m.days}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 + i * 0.05 }}
                  className="flex items-center gap-2 px-3 py-2 rounded-xl"
                  style={{
                    background: m.achieved ? "rgba(255,255,255,0.07)" : "rgba(255,255,255,0.03)",
                    border: m.achieved ? "1px solid rgba(255,255,255,0.12)" : "1px solid rgba(255,255,255,0.05)",
                  }}
                >
                  <span className="w-5 flex justify-center text-muted-foreground">{m.hasGift ? <Gift size={14} strokeWidth={1.5} /> : <Star size={14} strokeWidth={1.5} />}</span>
                  <div className="flex-1">
                    <p className={`text-xs font-medium ${m.achieved ? "text-white" : "text-[#a4a4a8]"}`}>
                      {m.label}
                    </p>
                    <p className="text-[11px] text-[#a4a4a8]">Day {m.days} · +{m.bonus} credits{m.hasGift ? " · gift" : ""}</p>
                  </div>
                  {m.achieved ? (
                    <CheckCircle2 className="w-4 h-4 flex-shrink-0" style={{ color: "#d4d4d8" }} />
                  ) : (
                    <div className="w-4 h-4 rounded-full flex-shrink-0"
                      style={{ border: "1.5px solid rgba(255,255,255,0.15)" }} />
                  )}
                </motion.div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
