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

const CHARACTER_AGES: Record<string, number> = { "vivienne-sterling": 40 };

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
  const companionList = companionsForPreview(companions).filter((item) => item.id === "vivienne-sterling");
  const filteredCompanions = companionList;

  const openConversation = (companionId: string) => {
    haptic("medium");
    navigate(`/companions/${companionId}`);
  };

  return (
    <AppLayout>
      <div className="page-companions p-4 pt-4 space-y-5">
        <div className="grid grid-cols-1 gap-4">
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
          ) : filteredCompanions.length ? (
            filteredCompanions.map((companion, i) => (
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
                      {((companion as typeof companion & { tags?: string }).tags || "").split(",").filter(Boolean).slice(0, 3).length > 0 && <div className="mt-1 flex flex-wrap gap-1">{((companion as typeof companion & { tags?: string }).tags || "").split(",").filter(Boolean).slice(0, 3).map((tag) => <span key={tag} className="rounded-full bg-white/[0.06] px-1.5 py-0.5 text-[9px] capitalize text-white/55">{tag.replace(/-/g, " ")}</span>)}</div>}
                    </div>
                  </div>
                </button>
              </motion.div>
            ))
          ) : (
            <div className="col-span-2 rounded-xl border border-[#303034] bg-[#1c1c1e] p-6 text-center">
              <p className="text-sm leading-relaxed text-white/60">No companions match your search or selected traits.</p>

            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
