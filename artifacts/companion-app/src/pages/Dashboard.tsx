import { useGetMe, getGetMeQueryKey, useListCompanions, getListCompanionsQueryKey } from "@workspace/api-client-react";
import { AppLayout } from "@/components/layout/AppLayout";
import { StreakBanner } from "@/components/StreakBanner";
import { motion, AnimatePresence } from "framer-motion";
import { StreakClaimModal } from "@/components/StreakClaimModal";
import { SurpriseOfferModal } from "@/components/SurpriseOfferModal";
import { useQuery } from "@tanstack/react-query";
import { useState, useEffect } from "react";
import { ArrowUpRight, Coins, Heart, MessageCircle, MoonStar, Sparkles, ShoppingBag, Crown } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useTranslation } from "react-i18next";
import { useTelegram } from "@/context/TelegramContext";
import { Link, useLocation } from "wouter";
import { companionMood, companionPortraitUrl } from "@/lib/artwork";
import { CompanionMoodBadge } from "@/components/CompanionMoodBadge";

export default function Dashboard() {
  const { t } = useTranslation();
  const { isPremium, haptic } = useTelegram();
  const [, navigate] = useLocation();
  const { data: user, isLoading: userLoading } = useGetMe({ query: { queryKey: getGetMeQueryKey() } });
  const { data: companions, isLoading: companionsLoading } = useListCompanions({ query: { queryKey: getListCompanionsQueryKey() } });
  const companionList = Array.isArray(companions) ? companions : [];
  const displayName = user?.firstName || user?.username || "there";
  const { data: streak } = useQuery<{ canClaimToday: boolean }>({
    queryKey: ["streak"],
    queryFn: () => fetch(import.meta.env.BASE_URL + "api/users/me/streak").then((r) => r.json()),
    staleTime: 60_000,
  });
  const [modal, setModal] = useState<"none" | "streak" | "surprise">("none");
  const [surprise, setSurprise] = useState<{ trigger: "streak_milestone" | "streak_reset"; streakDays: number }>({ trigger: "streak_milestone", streakDays: 7 });

  useEffect(() => {
    if (!streak?.canClaimToday) return;
    const today = new Date().toISOString().split("T")[0];
    if (sessionStorage.getItem("streak_modal_shown") === today) return;
    sessionStorage.setItem("streak_modal_shown", today);
    const timer = window.setTimeout(() => setModal("streak"), 800);
    return () => window.clearTimeout(timer);
  }, [streak?.canClaimToday]);

  const handleStreakClaimed = (data: { rewardCredits: number; streakDays: number; isWeeklyBonus: boolean; isMonthlyBonus: boolean; milestoneGift: { itemName: string; emoji: string } | null; streakReset: boolean }) => {
    setModal("none");
    if (data.isWeeklyBonus || data.streakReset) {
      const now = Date.now();
      const last = Number(localStorage.getItem("last_surprise_offer") ?? 0);
      if (now - last > 48 * 60 * 60 * 1000) {
        localStorage.setItem("last_surprise_offer", String(now));
        setSurprise({ trigger: data.streakReset ? "streak_reset" : "streak_milestone", streakDays: data.streakDays });
        window.setTimeout(() => setModal("surprise"), 600);
      }
    }
  };

  return (
    <AppLayout>
      <AnimatePresence>
        {modal === "streak" && <StreakClaimModal key="streak-modal" onClose={() => setModal("none")} onClaimed={handleStreakClaimed} />}
        {modal === "surprise" && <SurpriseOfferModal key="surprise-modal" trigger={surprise.trigger} streakDays={surprise.streakDays} onClose={() => setModal("none")} />}
      </AnimatePresence>
      <div className="sugar-home px-4 pt-7 pb-8 space-y-7">
        <motion.header initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-[0.32em] text-primary mb-2">Sugar Chat · your private world</p>
            <h1 className="font-serif text-[32px] leading-[1.05] tracking-tight">{t("dashboard.welcome")}, <span className="text-gradient-red">{displayName}</span></h1>
            <p className="text-sm text-muted-foreground mt-2">Someone is waiting to hear from you.</p>
          </div>
          <Link href="/credits" className="shrink-0">
            <motion.div whileTap={{ scale: 0.94 }} className="credit-chip glass-card rounded-full px-3 py-2 flex items-center gap-2">
              <Coins className="w-4 h-4 text-primary" />
              <span className="text-sm font-bold tabular-nums">{userLoading ? "—" : user?.credits ?? 0}</span>
              <ArrowUpRight className="w-3 h-3 text-muted-foreground" />
            </motion.div>
          </Link>
        </motion.header>

        <motion.section initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }}
          className="relative overflow-hidden rounded-[28px] p-5 min-h-[218px] flex flex-col justify-between border border-white/15"
          style={{ background: "linear-gradient(125deg, #29101c 0%, #10131e 100%)", boxShadow: "0 22px 48px rgba(0,0,0,.28)" }}>
          {companionList[0] && <img src={companionPortraitUrl(companionList[0].id, companionList[0].avatarUrl)} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full object-cover object-[center_28%] opacity-55" />}
          <div className="absolute inset-0 bg-gradient-to-r from-[#16060d]/95 via-[#210913]/70 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/10" />
          <div className="absolute -right-10 -top-14 h-56 w-56 rounded-full border border-white/20" />
          <div className="relative z-10 flex items-center justify-between">
            <span className="rounded-full border border-white/25 bg-black/25 px-3 py-1.5 text-[9px] font-bold tracking-[0.24em] text-white/85 uppercase backdrop-blur-md">Your private world</span>
            {isPremium && <span className="inline-flex items-center gap-1 rounded-full bg-black/20 px-2 py-1 text-[9px] font-bold text-white"><Crown className="w-3 h-3" /> PREMIUM</span>}
          </div>
          <div className="relative z-10 flex items-end justify-between gap-4">
            <div className="max-w-[235px]">
              <h2 className="font-serif text-[30px] leading-[.98] tracking-tight text-white">{companionList[0] ? `Meet ${companionList[0].name}` : "A little closer, a little more you."}</h2>
              <p className="text-xs text-white/80 mt-2 max-w-[210px]">Find the voice, mood and company you are craving today.</p>
            </div>
            <motion.button whileTap={{ scale: 0.92 }} onClick={() => { haptic("light"); navigate("/companions"); }}
              className="liquid-glass-button shrink-0 w-11 h-11 rounded-full bg-white text-[#a91438] grid place-items-center shadow-lg" aria-label="Explore companions">
              <ArrowUpRight className="w-5 h-5" />
            </motion.button>
          </div>
        </motion.section>

        <section className="space-y-3">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-[10px] uppercase tracking-[0.25em] text-primary font-semibold">Your companions</p>
              <h2 className="font-serif text-2xl mt-1">Meet your companions</h2>
            </div>
            <Link href="/companions" className="text-xs font-semibold text-primary flex items-center gap-1">See all <ArrowUpRight className="w-3.5 h-3.5" /></Link>
          </div>

          {companionsLoading ? (
            <div className="grid grid-cols-2 gap-3">{[0,1,2,3].map(i => <Skeleton key={i} className="aspect-[.78] rounded-[22px] bg-white/5" />)}</div>
          ) : companionList.length ? (
            <div className="grid grid-cols-2 gap-3">
              {companionList.map((companion, i) => (
                <motion.article key={companion.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.08 + i * 0.055, type: "spring", stiffness: 260, damping: 24 }}
                  whileTap={{ scale: 0.975 }} onClick={() => { haptic("medium"); navigate(`/conversations/${companion.id}`); }}
                  className="companion-tile group relative overflow-hidden rounded-[22px] text-left cursor-pointer" role="button" tabIndex={0} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); navigate(`/conversations/${companion.id}`); } }}>
                  <div className="aspect-[.78] relative">
                    <img src={companionPortraitUrl(companion.id, companion.avatarUrl)} alt={companion.name} className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" loading={i > 3 ? "lazy" : "eager"} />
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/25 to-transparent" />
                    <div className="absolute top-3 left-3 rounded-full border border-white/20 bg-black/25 backdrop-blur-md px-2 py-1 text-[9px] text-white/90">{companion.creditCostText} / msg</div>
                    <CompanionMoodBadge personality={companion.personality} companionName={companion.name} className="absolute top-3 right-3" />
                    <div className="absolute bottom-0 inset-x-0 p-3">
                      <h3 className="font-serif text-[19px] text-white leading-tight">{companion.name}</h3>
                      <p className="mood-caption mt-1 truncate">{companionMood(companion.personality).label}</p>
                      <p className="text-[10px] text-white/65 mt-1 line-clamp-1">{companion.personality}</p>
                      <div className="mt-3 flex items-center justify-between">
                        <span className="text-[10px] font-semibold tracking-wide text-white/85 flex items-center gap-1"><MessageCircle className="w-3 h-3" /> Chat now</span>
                        <span className="w-7 h-7 rounded-full bg-white/15 border border-white/25 backdrop-blur-md grid place-items-center"><ArrowUpRight className="w-3.5 h-3.5 text-white" /></span>
                      </div>
                    </div>
                  </div>
                </motion.article>
              ))}
            </div>
          ) : (
            <div className="glass-card rounded-2xl p-6 text-center">
              <Heart className="w-7 h-7 text-primary mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">Your next connection is just around the corner.</p>
              <Link href="/companions" className="inline-flex mt-3 text-sm font-semibold text-primary">Explore companions</Link>
            </div>
          )}
        </section>

        <div className="grid grid-cols-2 gap-3">
          <Link href="/shop" className="feature-tile glass-card rounded-[22px] p-4 min-h-[130px] flex flex-col justify-between">
            <div className="w-9 h-9 rounded-xl bg-primary/15 text-primary grid place-items-center"><ShoppingBag className="w-4 h-4" /></div>
            <div><p className="font-serif text-lg">The boutique</p><p className="text-[10px] text-muted-foreground mt-0.5">Gifts, moments & surprises</p></div>
          </Link>
          <button onClick={() => { haptic("light"); if (companionList[0]) navigate(`/tarot/${companionList[0].id}`); else navigate("/companions"); }}
            className="feature-tile glass-card rounded-[22px] p-4 min-h-[130px] text-left flex flex-col justify-between">
            <div className="w-9 h-9 rounded-xl bg-rose-500/15 text-primary grid place-items-center"><MoonStar className="w-4 h-4" /></div>
            <div><p className="font-serif text-lg">Tarot ritual</p><p className="text-[10px] text-muted-foreground mt-0.5">Scratch beneath the surface</p></div>
          </button>
        </div>

        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <div><p className="text-[10px] uppercase tracking-[0.25em] text-primary font-semibold">Your daily streak</p><h2 className="font-serif text-xl mt-1">Keep your streak going</h2></div>
            <Sparkles className="w-5 h-5 text-primary" />
          </div>
          <div className={streak?.canClaimToday ? "cursor-pointer" : ""} onClick={() => { if (streak?.canClaimToday) setModal("streak"); }}><StreakBanner /></div>
        </section>

        <Link href="/plans" className="flex items-center justify-between rounded-2xl border border-primary/20 bg-primary/[0.07] p-4">
          <div><p className="font-serif text-base">Membership</p><p className="text-[11px] text-muted-foreground mt-1">See plans and member benefits</p></div>
          <div className="w-9 h-9 rounded-full bg-primary/15 grid place-items-center text-primary"><Crown className="w-4 h-4" /></div>
        </Link>
      </div>
    </AppLayout>
  );
}
