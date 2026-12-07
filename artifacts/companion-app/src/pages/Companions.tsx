import { useListCompanions, getListCompanionsQueryKey } from "@workspace/api-client-react";
import { AppLayout } from "@/components/layout/AppLayout";
import { motion } from "framer-motion";
import { Skeleton } from "@/components/ui/skeleton";
import { useTranslation } from "react-i18next";
import { useTelegram } from "@/context/TelegramContext";
import { useLocation } from "wouter";
import { useState } from "react";
import { companionPortraitUrl } from "@/lib/artwork";
import { companionsForPreview } from "@/lib/demo-data";

const CHARACTER_AGES: Record<string, number> = {
  "elena-voss": 27,
  "mia-reyes": 25,
  "raven-noir": 29,
  "hana-sato": 24,
  "lilith-vex": 26,
  "alex-rivera": 28,
  "isabella-rose": 27,
  "nya-miko": 24,
  "rhea-kane": 31,
  "sophie-laurent": 28,
  "sylvana-nightwhisper": 30,
  "victoria-hale": 32,
};

function CompanionAvatar({ src, name }: { src: string; name: string }) {
  const [failed, setFailed] = useState(false);
  const initials = name
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  if (failed) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-rose-950 via-black to-rose-900">
        <div className="text-4xl font-serif font-bold text-white/90 drop-shadow-[0_0_18px_rgba(244,63,94,0.45)]">{initials}</div>
        
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={name}
      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
      onError={() => setFailed(true)}
    />
  );
}

export default function Companions() {
  const { t } = useTranslation();
  const { haptic } = useTelegram();
  const [, navigate] = useLocation();
  const { data: companions, isLoading } = useListCompanions({ query: { queryKey: getListCompanionsQueryKey() } });
  const companionList = companionsForPreview(companions);

  const openConversation = (companionId: string) => {
    haptic("medium");
    navigate(`/conversations/${companionId}`);
  };

  return (
    <AppLayout>
      <div className="page-companions p-4 pt-8 space-y-5">
        <motion.header initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="space-y-1">
          <h1 className="text-3xl font-serif text-gradient-red">{t("companions.title")}</h1>
          
        </motion.header>

        <div className="grid grid-cols-2 gap-3">
          {isLoading ? (
            Array(4).fill(0).map((_, i) => (
              <div key={i} className="companion-skeleton-card rounded-xl overflow-hidden">
                <Skeleton className="h-44 w-full rounded-none bg-white/5" />
                <div className="p-3 space-y-1.5">
                  <Skeleton className="h-4 w-2/3 bg-white/5" />
                  <Skeleton className="h-3 w-1/2 bg-white/5" />
                </div>
              </div>
            ))
          ) : companionList.length ? (
            companionList.map((companion, i) => (
              <motion.div key={companion.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i * 0.035, 0.28), duration: 0.22 }}>
                <button type="button" className="companion-matte-card" onClick={() => openConversation(companion.id)} aria-label={`Open ${companion.name}`}>
                  <div className="companion-matte-card__portrait">
                    <CompanionAvatar src={companionPortraitUrl(companion.id, companion.avatarUrl)} name={companion.name} />
                  </div>
                  <div className="companion-matte-card__copy">
                    <h3>{companion.name}</h3>
                    <div className="companion-matte-card__meta">
                      {(companion as typeof companion & { age?: number | string }).age ?? CHARACTER_AGES[companion.id] ? <span>{(companion as typeof companion & { age?: number | string }).age ?? CHARACTER_AGES[companion.id]}</span> : null}
                      <p>{((companion as typeof companion & { openingScenario?: string; scenario?: string }).openingScenario || (companion as typeof companion & { scenario?: string }).scenario || companion.greetingText || companion.personality || "").slice(0, 92)}</p>
                    </div>
                  </div>
                </button>
              </motion.div>
            ))
          ) : (
            <p className="col-span-2 rounded-xl bg-[#1c1c1e] p-6 text-center text-sm leading-relaxed text-white/60">
              {t("onboarding.no_companions")}
            </p>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
