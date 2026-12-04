import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { useState } from "react";

interface NsfwModalProps {
  onConfirm: () => Promise<void>;
  onDecline: () => void;
}

export function NsfwModal({ onConfirm, onDecline }: NsfwModalProps) {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);

  const handleConfirm = async () => {
    if (loading) return;
    setLoading(true);
    try {
      await onConfirm();
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.main
      key="nsfw-overlay"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="sugar-gate fixed inset-0 z-[9999] isolate flex min-h-[100dvh] flex-col overflow-hidden text-white"
      aria-labelledby="sugar-gate-title"
    >
      <div className="sugar-gate__fallback" aria-hidden="true" />
      <video
        className="sugar-gate__video"
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        poster="https://images.pexels.com/videos/7571605/pexels-photo-7571605.jpeg?auto=compress&dpr=1&h=750&w=1260"
        aria-hidden="true"
      >
        <source src="https://videos.pexels.com/video-files/7571605/7571605-hd_1080_1920_25fps.mp4" type="video/mp4" />
      </video>
      <div className="sugar-gate__grade" aria-hidden="true" />
      <div className="sugar-gate__glass" aria-hidden="true" />
      <div className="sugar-gate__grain" aria-hidden="true" />

      <header className="sugar-gate__top relative z-10 flex items-center justify-between px-6 pt-[max(26px,env(safe-area-inset-top))] sm:px-10">
        <span className="sugar-gate__wordmark">SUGAR CHAT</span>
        <span className="sugar-gate__age">18+</span>
      </header>

      <section className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center px-6 pb-8 text-center">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: 0.12 }}
          className="sugar-gate__copy"
        >
          <p className="sugar-gate__eyebrow">A PRIVATE WORLD</p>
          <h1 id="sugar-gate-title" className="sugar-gate__title">SUGAR<span>CHAT</span></h1>
          <p className="sugar-gate__legal">{t("nsfw.body")}</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: 0.35 }}
          className="sugar-gate__actions"
        >
          <Button onClick={handleConfirm} disabled={loading} aria-label={t("nsfw.confirm")} className="sugar-gate__enter">
            {loading ? <span className="flex items-center gap-3"><span className="sugar-gate__spinner" />{t("nsfw.confirm")}</span> : "ENTER"}
          </Button>
          <button type="button" onClick={onDecline} className="sugar-gate__leave">{t("nsfw.decline")}</button>
        </motion.div>
      </section>

      <footer className="sugar-gate__footer relative z-10 px-6 pb-[max(22px,env(safe-area-inset-bottom))] text-center">
        <span>BY CONTINUING, YOU CONFIRM YOU ARE 18 OR OLDER</span>
      </footer>
    </motion.main>
  );
}
