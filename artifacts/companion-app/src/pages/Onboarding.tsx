import { useState } from "react";
import { motion } from "framer-motion";
import { useTelegram } from "@/context/TelegramContext";
import { useLocation } from "wouter";
import { ChevronRight, Zap } from "lucide-react";
import { useTranslation } from "react-i18next";
import { companionPortraitUrl } from "@/lib/artwork";

interface OnboardingProps {
  firstName: string;
  credits: number;
  onComplete: () => void;
}

function UserAvatar({ photoUrl, firstName }: { photoUrl: string | null; firstName: string }) {
  const [imgFailed, setImgFailed] = useState(false);
  const initials = firstName.slice(0, 2).toUpperCase();

  if (photoUrl && !imgFailed) {
    return <img src={photoUrl} alt="" className="h-full w-full object-cover" onError={() => setImgFailed(true)} />;
  }

  return <span className="text-xs font-medium">{initials || "SC"}</span>;
}

export default function Onboarding({ firstName, credits, onComplete }: OnboardingProps) {
  const { t } = useTranslation();
  const { photoUrl, haptic } = useTelegram();
  const [, navigate] = useLocation();

  const startConversation = () => {
    haptic("medium");
    onComplete();
    navigate("/conversations/vivienne-sterling");
  };

  return (
    <main className="onboarding-page min-h-[100dvh] text-foreground">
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
              <Zap size={16} strokeWidth={1.5} aria-hidden="true" />
              <span className="tabular-nums">{credits}</span>
              <span className="onboarding-credit__label">{t("onboarding.credits_label")}</span>
            </span>
          </div>
        </header>

        <motion.section
          className="onboarding-welcome"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
          aria-labelledby="onboarding-title"
        >
          <div className="onboarding-gallery" role="group" aria-label="Vivienne Sterling">
            <figure className="onboarding-gallery__portrait intro-portrait-main">
              <img src={companionPortraitUrl("vivienne-sterling")} alt="Vivienne Sterling" />
            </figure>
          </div>

          <div className="onboarding-welcome__copy">
            <p className="onboarding-eyebrow">{t("onboarding.intro_eyebrow")}</p>
            <h1 id="onboarding-title" className="onboarding-title text-balance">
              {t("onboarding.welcome_title")}
            </h1>
            <p className="onboarding-description">{t("onboarding.welcome_sub")}</p>
            <p className="mt-2 max-w-xs text-center text-[11px] leading-relaxed text-white/55">15 welcome credits, plus 5 free credits each day. One credit sends a text reply; images cost 8 credits. Daily credits refresh at midnight Kyiv time.</p>
          </div>

          <div className="onboarding-welcome__footer">
            <p className="onboarding-companion-count">
              <span className="onboarding-status-dot" aria-hidden="true" />
              {t("onboarding.companions_waiting")}
            </p>
            <motion.button
              type="button"
              onClick={startConversation}
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
              className="onboarding-primary"
            >
              <span>{t("onboarding.cta")}</span>
              <ChevronRight size={18} strokeWidth={1.5} aria-hidden="true" />
            </motion.button>
            <p className="onboarding-wordmark">Sugar chat · a private world</p>
            <p className="mx-auto mt-3 max-w-xs text-center text-[10px] leading-relaxed text-white/45">
              Fictional AI companions — not real people. Conversations are AI-generated. See our <a className="underline underline-offset-2 text-white/65" href={`${import.meta.env.BASE_URL}legal/ai`}>AI notice</a> and <a className="underline underline-offset-2 text-white/65" href={`${import.meta.env.BASE_URL}legal/privacy`}>Privacy notice</a>.
            </p>
          </div>
        </motion.section>
      </div>
    </main>
  );
}
