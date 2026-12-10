import { useListCompanions, getListCompanionsQueryKey } from "@workspace/api-client-react";
import { motion } from "framer-motion";
import { BookOpen, ChevronRight } from "lucide-react";
import { AppLayout } from "@/components/layout/AppLayout";
import { companionPortraitUrl } from "@/lib/artwork";
import { tarotCardBackSrc } from "@/components/TarotArtwork";
import { companionsForPreview } from "@/lib/demo-data";
import { useLocation } from "wouter";

export default function TarotHome() {
  const { data, isLoading } = useListCompanions({ query: { queryKey: getListCompanionsQueryKey() } });
  const companion = companionsForPreview(data).find((item) => item.id === "vivienne-sterling");
  const companionAge = (companion as typeof companion & { age?: number } | undefined)?.age ?? 40;
  const [, navigate] = useLocation();

  return (
    <AppLayout>
      <main className="tarot-home px-4 pt-5 pb-10">
        <section className="tarot-hero">
          <div>
            <p className="tarot-eyebrow"><span className="tarot-yellow-mark" /> Tidewake Arcana · Complete 22-card Major Arcana</p>
            <h1>A quiet spread for the question you brought with you</h1>
            <p>Choose a theme, draw three or five cards, and explore the story they suggest.</p>
          </div>
          <div className="tarot-hero-fan" aria-hidden="true">
            <img src={tarotCardBackSrc()} alt="" />
            <img src={tarotCardBackSrc()} alt="" />
            <img src={tarotCardBackSrc()} alt="" />
          </div>
        </section>

        <details className="tarot-guide-panel mt-4">
          <summary><span>How to read the cards</span><span className="tarot-guide-hint">A short guide</span></summary>
          <div className="tarot-guide-content">
            <section><p className="tarot-eyebrow">Begin</p><ol><li>Choose a theme that feels present.</li><li>Notice the position before interpreting the image.</li><li>Read the card, then the upright or reversed meaning.</li><li>Keep what is useful. The cards are prompts, not instructions.</li></ol></section>
            <section><p className="tarot-eyebrow">Go deeper</p><ul><li>Look for patterns across the spread rather than isolated answers.</li><li>Ask what remains in your control.</li><li>Use the card guide to revisit a symbol or reading.</li></ul></section>
          </div>
        </details>

        <section className="mt-6" aria-label="Choose a companion for your reading">
          <div className="mb-3 flex items-center justify-between">
            <div><p className="tarot-eyebrow">Your reading companion</p><p className="tarot-section-copy">One voice, one story</p></div>
            <button type="button" className="tarot-icon-button" onClick={() => navigate("/tarot/library")} aria-label="Open the Tidewake card guide"><BookOpen size={18} /></button>
          </div>
          {isLoading ? <div className="tarot-companion-choice-skeleton" aria-label="Loading companion" /> : companion ? (
            <motion.button type="button" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2 }} onClick={() => navigate(`/tarot/${companion.id}`)} className="tarot-companion-choice">
              <img src={companionPortraitUrl(companion.id, companion.avatarUrl)} alt="" />
              <span className="tarot-companion-choice-copy"><strong>{companion.name}</strong><span>Age {companionAge}</span><small>Begin a three or five card reading with Vivienne</small></span>
              <ChevronRight size={18} />
            </motion.button>
          ) : <p className="tarot-empty-state">The reading companion is not available right now.</p>}
        </section>
      </main>
    </AppLayout>
  );
}
