import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Glass } from "glisse";
import { useListCompanions, getListCompanionsQueryKey } from "@workspace/api-client-react";
import { useTelegram } from "@/context/TelegramContext";
import { useLocation } from "wouter";
import { ArrowLeft, ChevronRight, MessageCircle, Moon, Sun, Zap } from "lucide-react";
import { useTranslation } from "react-i18next";
import { companionPortraitUrl } from "@/lib/artwork";
import { FlutedGlassBackdrop } from "@/components/layout/FlutedGlassBackdrop";

interface OnboardingProps {
  firstName: string;
  credits: number;
  onComplete: () => void;
}

const introPortraits = [
  { id: "elena-voss", position: "intro-portrait-main" },
  { id: "raven-noir", position: "intro-portrait-top" },
  { id: "mia-reyes", position: "intro-portrait-bottom" },
];

function UserAvatar({ photoUrl, firstName }: { photoUrl: string | null; firstName: string }) {
  const [imgFailed, setImgFailed] = useState(false);
  const initials = firstName.slice(0, 2).toUpperCase();

  if (photoUrl && !imgFailed) {
    return <img src={photoUrl} alt="" className="h-full w-full object-cover" onError={() => setImgFailed(true)} />;
  }

  return <span className="text-xs font-semibold">{initials || "SC"}</span>;
}

function CompanionCard({
  companion,
  onSelect,
  index,
}: {
  companion: { id: string; name: string; avatarUrl: string; personality: string; creditCostText: number };
  onSelect: (id: string) => void;
  index: number;
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const [selecting, setSelecting] = useState(false);

  const handleSelect = () => {
    if (selecting) return;
    setSelecting(true);
    onSelect(companion.id);
  };

  return (
    <motion.button
      type="button"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index * 0.055, 0.3), duration: 0.45, ease: [0.3, 0.95, 0.85, 1] }}
      onClick={handleSelect}
      disabled={selecting}
      aria-label={`Start a conversation with ${companion.name}`}
      className="onboarding-companion group w-full text-left focus-visible:outline-none"
    >
      <div className="onboarding-companion__image">
        {imgFailed ? (
          <div className="onboarding-companion__fallback" aria-hidden="true">
            <span>{companion.name.slice(0, 2).toUpperCase()}</span>
          </div>
        ) : (
          <img
            src={companionPortraitUrl(companion.id, companion.avatarUrl)}
            alt=""
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.035]"
            onError={() => setImgFailed(true)}
          />
        )}
        <span className="onboarding-companion__shade" aria-hidden="true" />
        {selecting && (
          <span className="onboarding-companion__loading" role="status">
            <span className="sr-only">Opening conversation</span>
          </span>
        )}
        <span className="onboarding-companion__details">
          <span className="onboarding-companion__name">{companion.name}</span>
          <span className="onboarding-companion__personality">{companion.personality}</span>
        </span>
        <span className="onboarding-companion__action" aria-hidden="true">
          <MessageCircle size={17} strokeWidth={1.7} />
        </span>
      </div>
      <span className="onboarding-companion__cost">
        <Zap size={12} strokeWidth={1.8} />
        {companion.creditCostText} cr/msg
      </span>
    </motion.button>
  );
}

export default function Onboarding({ firstName, credits, onComplete }: OnboardingProps) {
  const { t } = useTranslation();
  const { photoUrl, haptic } = useTelegram();
  const [step, setStep] = useState<"welcome" | "pick">("welcome");
  const [lightMode, setLightMode] = useState(() => document.documentElement.classList.contains("light"));
  const [, navigate] = useLocation();
  const { data: companions, isLoading } = useListCompanions({ query: { queryKey: getListCompanionsQueryKey() } });
  const companionList = Array.isArray(companions) ? companions : [];

  const handleCompanionSelect = (companionId: string) => {
    haptic("medium");
    onComplete();
    navigate(`/conversations/${companionId}`);
  };

  const toggleTheme = () => {
    const next = !lightMode;
    setLightMode(next);
    document.documentElement.classList.toggle("light", next);
    try { localStorage.setItem("sugar_theme", next ? "light" : "dark"); } catch { /* storage unavailable */ }
  };

  return (
    <main className="onboarding-page min-h-[100dvh] text-foreground">
      <div className="app-glass-backdrop" aria-hidden="true">
        <FlutedGlassBackdrop />
      </div>
      <div className="onboarding-shell">
        <header className="onboarding-topbar">
          <div className="onboarding-brand">
            <span className="onboarding-brand__avatar" aria-hidden="true">
              <UserAvatar photoUrl={photoUrl} firstName={firstName} />
            </span>
            <span className="onboarding-brand__name">Sugar Chat</span>
          </div>
          <div className="onboarding-topbar__actions">
            <span className="onboarding-credit" aria-label={`${credits} ${t("onboarding.credits_label")}`}>
              <Zap size={14} fill="currentColor" strokeWidth={1.8} aria-hidden="true" />
              <span className="tabular-nums">{credits}</span>
              <span className="onboarding-credit__label">{t("onboarding.credits_label")}</span>
            </span>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={lightMode ? "Switch to dark mode" : "Switch to light mode"}
              className="onboarding-theme-toggle"
            >
              {lightMode ? <Moon size={17} strokeWidth={1.8} /> : <Sun size={17} strokeWidth={1.8} />}
            </button>
          </div>
        </header>

        <AnimatePresence mode="wait" initial={false}>
          {step === "welcome" ? (
            <motion.section
              key="welcome"
              className="onboarding-welcome"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, x: -28 }}
              transition={{ duration: 0.42, ease: [0.24, 0.55, 0.37, 1] }}
              aria-labelledby="onboarding-title"
            >
              <div className="onboarding-gallery" role="group" aria-label="A first look at your companions">
                {introPortraits.map((portrait, index) => (
                  <motion.figure
                    key={portrait.id}
                    className={`onboarding-gallery__portrait ${portrait.position}`}
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.12 + index * 0.1, duration: 0.55, ease: [0.3, 0.95, 0.85, 1] }}
                  >
                    <img
                      data-glisse-backdrop={portrait.id === "mia-reyes" ? "" : undefined}
                      src={companionPortraitUrl(portrait.id)}
                      alt=""
                    />
                    {portrait.id === "mia-reyes" && (
                      <Glass variant="regular" className="onboarding-gallery__caption">
                        {t("onboarding.gallery_caption")}
                      </Glass>
                    )}
                  </motion.figure>
                ))}
                <span className="onboarding-gallery__frame" aria-hidden="true" />
              </div>

              <div className="onboarding-welcome__copy">
                <p className="onboarding-eyebrow">{t("onboarding.intro_eyebrow")}</p>
                <h1 id="onboarding-title" className="onboarding-title text-balance">
                  {t("onboarding.welcome_title", { name: firstName })}
                </h1>
                <p className="onboarding-description">{t("onboarding.welcome_sub")}</p>
              </div>

              <div className="onboarding-welcome__footer">
                <p className="onboarding-companion-count">
                  <span className="onboarding-status-dot" aria-hidden="true" />
                  {t("onboarding.companions_waiting", { count: companionList.length || 12 })}
                </p>
                <motion.button
                  type="button"
                  onClick={() => { haptic("medium"); setStep("pick"); }}
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.985 }}
                  transition={{ duration: 0.18, ease: "easeOut" }}
                  className="onboarding-primary"
                >
                  <span>{t("onboarding.cta")}</span>
                  <ChevronRight size={18} strokeWidth={1.8} aria-hidden="true" />
                </motion.button>
                <p className="onboarding-wordmark">SUGAR CHAT · A PRIVATE WORLD</p>
              </div>
            </motion.section>
          ) : (
            <motion.section
              key="pick"
              className="onboarding-picker"
              initial={{ opacity: 0, x: 28 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.38, ease: [0.24, 0.55, 0.37, 1] }}
              aria-labelledby="onboarding-picker-title"
            >
              <button type="button" className="onboarding-back" onClick={() => setStep("welcome")}>
                <ArrowLeft size={17} strokeWidth={1.8} aria-hidden="true" />
                <span>{t("onboarding.back")}</span>
              </button>
              <div className="onboarding-picker__heading">
                <p className="onboarding-eyebrow">{t("onboarding.picker_eyebrow")}</p>
                <h1 id="onboarding-picker-title" className="onboarding-title">{t("onboarding.pick_title")}</h1>
                <p className="onboarding-description">{t("onboarding.pick_sub")}</p>
              </div>

              <div className="onboarding-grid">
                {isLoading ? (
                  Array.from({ length: 4 }, (_, index) => (
                    <div key={index} className="onboarding-companion-skeleton" aria-hidden="true" />
                  ))
                ) : companionList.length ? (
                  companionList.map((companion, index) => (
                    <CompanionCard
                      key={companion.id}
                      companion={companion}
                      onSelect={handleCompanionSelect}
                      index={index}
                    />
                  ))
                ) : (
                  <p className="onboarding-empty">{t("onboarding.no_companions")}</p>
                )}
              </div>
            </motion.section>
          )}
        </AnimatePresence>
      </div>
    </main>
  );
}
