import { AppLayout } from "@/components/layout/AppLayout";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useGetMe, getGetMeQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { useTelegram } from "@/context/TelegramContext";
import { SUPPORTED_LANGUAGES } from "@/i18n";
import { User, Globe, Shield, ExternalLink, Moon } from "lucide-react";
import { StreakProgressCard } from "@/components/StreakProgressCard";
import { useState } from "react";
import { Link } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { useQuery, useMutation, useQueryClient as _useQueryClient } from "@tanstack/react-query";

interface BonusSummary {
  hasPremiumAccess: boolean;
  isTelegramPremium: boolean;
  dailyCreditAllowance: number;
  imageGenerationCost: number;
  badgeLabel: string;
}

export default function Settings() {
  const { t, i18n } = useTranslation();
  const { isPremium, haptic } = useTelegram();
  const { data: user, isLoading } = useGetMe({ query: { queryKey: getGetMeQueryKey() } });
  const { data: bonuses } = useQuery<BonusSummary>({
    queryKey: ["users", "bonuses"],
    queryFn: () => fetch(`${import.meta.env.BASE_URL}api/users/me/bonuses`, { headers: { "x-telegram-init-data": (window as any).Telegram?.WebApp?.initData ?? "dev" } }).then((r) => r.json()),
  });
  const qc = useQueryClient();
  const { toast } = useToast();
  const [saving, setSaving] = useState(false);
  const [selectedLang, setSelectedLang] = useState(i18n.language.slice(0, 2));

  const handleSaveLanguage = async () => {
    setSaving(true);
    haptic("medium");
    try {
      await fetch(`${import.meta.env.BASE_URL}api/users/me`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ language: selectedLang }),
      });
      i18n.changeLanguage(selectedLang);
      await qc.invalidateQueries({ queryKey: getGetMeQueryKey() });
      toast({ title: t("settings.saved") });
    } catch {
      toast({ variant: "destructive", title: "Failed to save" });
    } finally {
      setSaving(false);
    }
  };

  const handleResetAdult = async () => {
    haptic("heavy");
    await fetch(`${import.meta.env.BASE_URL}api/users/me`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ adultConfirmed: false }),
    });
    await qc.invalidateQueries({ queryKey: getGetMeQueryKey() });
    toast({ title: "Adult confirmation reset" });
  };

  return (
    <AppLayout>
      <div className="page-settings p-4 pt-4 space-y-6 pb-8">
{/* Account card */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}>
          <Card className="rounded-2xl overflow-hidden border-0">
            <CardContent className="p-4 space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full flex items-center justify-center"
                  style={{ background: "#2b2b2d" }}>
                  <User className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-sans font-medium text-base truncate">
                      {isLoading ? "..." : user?.username ? `@${user.username}` : user?.firstName ?? "Anonymous"}
                    </p>
                    {isPremium && (
                      <span className="flex items-center gap-0.5 text-xs font-medium px-1.5 py-0.5 rounded-full"
                        style={{ background: "#dedee0", color: "#111" }}>
                        <Shield className="w-2.5 h-2.5" /> Premium
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {t("settings.telegram_id")}: {isLoading ? "..." : user?.telegramId}
                  </p>
                </div>
              </div>
              <div className="h-px bg-white/15" />
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">{t("settings.premium")}</span>
                <span className={isPremium ? "text-[#c9c9cd] font-medium" : "text-muted-foreground"}>
                  {isPremium ? t("settings.premium_yes") : t("settings.premium_no")}
                </span>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {bonuses && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.15 }}>
            <Card className="rounded-2xl overflow-hidden border-0">
              <CardContent className="p-4 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-medium text-[#a4a4a8]">{t("settings.bonus_title")}</p>
                    <h2 className="font-sans text-lg text-foreground">
                      {bonuses.hasPremiumAccess ? bonuses.badgeLabel : t("settings.bonus_standard")}
                    </h2>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-muted-foreground">Image price</p>
                    <p className="text-lg font-bold text-foreground">{bonuses.imageGenerationCost} credits</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2 text-[11px] text-muted-foreground">
                  <span className="rounded-xl border border-white/10 bg-white/5 px-2.5 py-2">
                    {bonuses.dailyCreditAllowance} daily free credits · midnight Kyiv
                  </span>
                  <span className="rounded-xl border border-white/10 bg-white/5 px-2.5 py-2">
                    1 image · {bonuses.imageGenerationCost} credits
                  </span>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Streak progress */}
        <StreakProgressCard />

        {/* Language selector */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
          <Card className="rounded-2xl overflow-hidden border-0">
            <CardContent className="p-4 space-y-3">
              <div className="flex items-center gap-2 text-sm font-medium">
                <Globe className="w-4 h-4 text-primary" />
                {t("settings.language")}
              </div>
              <div className="grid grid-cols-3 gap-2">
                {SUPPORTED_LANGUAGES.map((lang) => (
                  <button
                    key={lang.code}
                    onClick={() => { setSelectedLang(lang.code); haptic("light"); }}
                    className={cn(
                      "flex flex-col items-center gap-1 p-2 rounded-xl text-xs font-medium transition-colors duration-160",
                      selectedLang === lang.code
                        ? "settings-language-choice is-selected"
                        : "settings-language-choice text-muted-foreground"
                    )}
                  >
                    <span className="text-[11px] font-semibold tracking-wide text-muted-foreground">{lang.code.toUpperCase()}</span>
                    <span className="text-[10px] leading-none">{lang.label}</span>
                  </button>
                ))}
              </div>
              <Button
                onClick={handleSaveLanguage}
                disabled={saving || selectedLang === (user?.language ?? "en")}
                className="morph-press w-full h-10 rounded-xl font-semibold"
              >
                {saving ? t("settings.save") + "..." : t("settings.save")}
              </Button>
            </CardContent>
          </Card>
        </motion.div>

        {/* Open bot */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}>
          <Card className="rounded-2xl overflow-hidden border-0">
            <CardContent className="p-4 space-y-3">
              <Button
                variant="ghost"
                className="morph-press w-full justify-between h-11 text-sm rounded-xl bg-white/5 hover:bg-white/10"
                onClick={() => {
                  haptic("light");
                  (window as any).Telegram?.WebApp?.openTelegramLink?.(`https://t.me/${import.meta.env.VITE_BOT_USERNAME ?? ""}`) ||
                    window.open("https://t.me", "_blank");
                }}
              >
                <span>{t("settings.open_bot")}</span>
                <ExternalLink className="w-4 h-4 text-muted-foreground" />
              </Button>
            </CardContent>
          </Card>
        </motion.div>

        {/* Daily tarot toggle */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.35 }}>
          <Card className="rounded-2xl overflow-hidden border-0">
            <CardContent className="p-4 space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Moon className="w-4 h-4 text-primary" />
                  <div>
                    <p className="text-sm font-medium text-foreground">{t("settings.daily_tarot_label")}</p>
                    <p className="text-[11px] text-muted-foreground leading-tight">{t("settings.daily_tarot_desc")}</p>
                  </div>
                </div>
                <button
                  onClick={async () => {
                    haptic("medium");
                    const newVal = !((user as any)?.dailyTarotEnabled ?? false);
                    await fetch(`${import.meta.env.BASE_URL}api/users/me`, {
                      method: "PATCH",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ dailyTarotEnabled: newVal }),
                    });
                    await qc.invalidateQueries({ queryKey: getGetMeQueryKey() });
                  }}
                  className={cn(
                    "relative w-12 h-6 rounded-full transition-colors duration-160 shrink-0",
                    (user as any)?.dailyTarotEnabled !== false ? "bg-primary" : "bg-white/10"
                  )}
                >
                  <span className={cn(
                    "absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-colors duration-160",
                    (user as any)?.dailyTarotEnabled !== false ? "left-[26px]" : "left-0.5"
                  )} />
                </button>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Legal & safety — available without interrupting the companion experience */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.38 }}>
          <Card className="rounded-2xl overflow-hidden border-0">
            <CardContent className="p-4 space-y-3">
              <div className="flex items-center gap-2 text-sm font-medium">
                <Shield className="w-4 h-4 text-muted-foreground" />
                Legal & safety
              </div>
              <div className="grid grid-cols-2 gap-x-4 gap-y-3 text-xs">
                <Link href="/legal/terms" className="text-muted-foreground hover:text-foreground underline underline-offset-4">Terms & Conditions</Link>
                <Link href="/legal/privacy" className="text-muted-foreground hover:text-foreground underline underline-offset-4">Privacy notice</Link>
                <Link href="/legal/acceptable-use" className="text-muted-foreground hover:text-foreground underline underline-offset-4">Acceptable use</Link>
                <Link href="/legal/ai" className="text-muted-foreground hover:text-foreground underline underline-offset-4">AI transparency</Link>
              </div>
              <p className="text-[10px] leading-relaxed text-muted-foreground/70">18+ only. Fictional adult roleplay is permitted between consenting adults. Content involving minors, exploitation or non-consensual intimate imagery is prohibited.</p>
            </CardContent>
          </Card>
        </motion.div>

        {/* Danger zone */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}>
          <Card className="rounded-2xl overflow-hidden border-0">
            <CardContent className="p-4 space-y-3">
              <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                <Shield className="w-3.5 h-3.5" />{t("settings.danger_zone")}
              </p>
              <Button
                variant="ghost"
                className="morph-press w-full h-10 text-sm rounded-xl bg-red-950/40 text-red-400 hover:bg-red-950/60 hover:text-red-300"
                onClick={handleResetAdult}
              >
                {t("settings.nsfw_reset")}
              </Button>
            </CardContent>
          </Card>
        </motion.div>

      </div>
    </AppLayout>
  );
}
