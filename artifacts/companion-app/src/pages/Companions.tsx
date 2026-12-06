import { useListCompanions, getListCompanionsQueryKey } from "@workspace/api-client-react";
import { AppLayout } from "@/components/layout/AppLayout";
import { motion } from "framer-motion";
import { Skeleton } from "@/components/ui/skeleton";
import { MessageCircle, Coins } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useTelegram } from "@/context/TelegramContext";
import { useLocation } from "wouter";
import { useState } from "react";
import { companionPortraitUrl } from "@/lib/artwork";
import { CompanionMoodBoard } from "@/components/CompanionMoodBoard";
import { companionsForPreview } from "@/lib/demo-data";
import { Glass } from "glisse";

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
      data-glisse-backdrop=""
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
              <div key={i} className="glass-card rounded-2xl overflow-hidden">
                <Skeleton className="h-44 w-full rounded-none bg-white/5" />
                <div className="p-3 space-y-1.5">
                  <Skeleton className="h-4 w-2/3 bg-white/5" />
                  <Skeleton className="h-3 w-1/2 bg-white/5" />
                </div>
              </div>
            ))
          ) : companionList.length ? (
            companionList.map((companion, i) => (
              <motion.div
                key={companion.id}
                initial={{ opacity: 0, scale: 0.93 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.1 + i * 0.08, type: "spring", stiffness: 300, damping: 25 }}
              >
                <div
                  className="glass-card rounded-[22px] overflow-hidden group cursor-pointer transition-transform duration-300 hover:-translate-y-1"
                  onClick={() => openConversation(companion.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") openConversation(companion.id);
                  }}
                >
                  <div className="companion-card-art relative aspect-[.76]">
                    <CompanionAvatar src={companionPortraitUrl(companion.id, companion.avatarUrl)} name={companion.name} />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/15 to-transparent" />
                    <CompanionMoodBoard id={companion.id} name={companion.name} personality={companion.personality} />
                    <Glass variant="clear" className="companion-card-liquid-glass" aria-hidden="true" />
                    <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                      style={{ background: "radial-gradient(ellipse at bottom, rgba(225,29,72,0.22) 0%, transparent 70%)" }} />
                    <div className="companion-card-copy absolute bottom-3 left-3 right-3">
                      <h3 className="font-serif font-semibold text-white text-[17px] leading-tight drop-shadow-sm">{companion.name}</h3>
                      <p className="text-[10px] text-white/60 line-clamp-1 mt-0.5">{companion.personality}</p>
                    </div>
                  </div>
                  <div className="p-3 flex items-center justify-between bg-white/[0.025]">
                    <div className="flex items-center gap-1 text-muted-foreground">
                      <Coins className="w-3 h-3" />
                      <span className="text-[10px] font-medium">{companion.creditCostText} {t("companions.cost_per_msg")}</span>
                    </div>
                    <button
                      type="button"
                      aria-label={`${t("companions.chat_now")} ${companion.name}`}
                      className="morph-press w-7 h-7 rounded-full flex items-center justify-center hover:scale-110 active:scale-95"
                      style={{ background: "linear-gradient(135deg, hsl(348 76% 49%), hsl(351 88% 62%))", boxShadow: "0 0 10px rgba(225,29,72,0.4)" }}
                      onClick={(e) => { e.stopPropagation(); openConversation(companion.id); }}
                    >
                      <MessageCircle className="w-3.5 h-3.5 text-white" />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))
          ) : (
            <p className="col-span-2 rounded-2xl glass-card p-6 text-center text-sm leading-relaxed text-muted-foreground">
              {t("onboarding.no_companions")}
            </p>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
