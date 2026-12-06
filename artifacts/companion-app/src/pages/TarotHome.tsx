import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, BookOpen, Compass, WandSparkles } from "lucide-react";
import { useListCompanions, getListCompanionsQueryKey } from "@workspace/api-client-react";
import { AppLayout } from "@/components/layout/AppLayout";
import { companionPortraitUrl } from "@/lib/artwork";
import { companionsForPreview } from "@/lib/demo-data";
import { TarotArtwork } from "@/components/TarotArtwork";
import { Glass } from "glisse";
import { TAROT_CARDS } from "@workspace/tarot";
import { useLocation } from "wouter";

const featuredCards = [TAROT_CARDS.find((card) => card.name === "The Fool")!, TAROT_CARDS.find((card) => card.name === "The Lovers")!, TAROT_CARDS.find((card) => card.name === "The Star")!];

export default function TarotHome() {
  const { data: companions, isLoading } = useListCompanions({ query: { queryKey: getListCompanionsQueryKey() } });
  const companionList = companionsForPreview(companions);
  const [, navigate] = useLocation();
  const [deck, setDeck] = useState<"classic" | "modern">("classic");

  return (
    <AppLayout>
      <div className="tarot-home p-4 pt-6 pb-10">
        <motion.header initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mb-6 flex items-center gap-3">
          <div className="tarot-mark"><WandSparkles size={20} /></div>
          <div>
            
            <h1 className="font-serif text-3xl tracking-tight">The reading room</h1>
          </div>
        </motion.header>

        <motion.section initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .06 }} className="tarot-intro glass-card">
          <div className="tarot-intro-gallery" aria-hidden="true">
            {featuredCards.map((card, index) => <div key={card.name} className={`tarot-hero-card tarot-hero-card-${index}`}><TarotArtwork card={card} deck={deck} className="tarot-hero-art" /></div>)}
          </div>
          <div className="tarot-intro-shade" />
          <div className="tarot-intro-copy">
            
            <h2 className="font-serif text-2xl leading-tight sm:text-3xl">A little less fortune.<br />A little more feeling.</h2>
            
          </div>
          
        </motion.section>

        <details className="tarot-guide-panel mt-5">
          <summary><span>How to read the cards</span><span className="tarot-guide-hint">A quick field guide</span></summary>
          <div className="tarot-guide-content">
            <section><p className="tarot-eyebrow">First reading</p><ol><li>Ask an open question about a situation, choice, or feeling—not a fixed yes-or-no prediction</li><li>Notice the card's position before interpreting its image</li><li>Read the scene, then the upright or reversed meaning, then your own response</li><li>Keep what feels useful; the cards are prompts for reflection, not instructions</li></ol></section>
            <section><p className="tarot-eyebrow">Reading deeper</p><ul><li>Look for repeated suits, numbers, court cards, and Major Arcana</li><li>Read neighbouring cards as a conversation, not as isolated definitions</li><li>A reversal can suggest blocked, inward, delayed, or excessive energy—not automatically a bad omen</li><li>Use the card guide whenever a symbol or historical detail is unfamiliar</li></ul></section>
          </div>
        </details>

        <section className="mt-7" aria-label="Choose a deck">
          <div className="mb-3 flex items-end justify-between"><div><h2 className="font-serif text-2xl">Two ways in</h2></div><button className="tarot-text-link" onClick={() => navigate("/tarot/library")}><BookOpen size={15} /> Card guide</button></div>
          <div className="tarot-deck-choices">
            <button className={`tarot-deck-option ${deck === "classic" ? "is-selected" : ""}`} onClick={() => setDeck("classic")} aria-pressed={deck === "classic"}>
              <span className="tarot-deck-preview tarot-deck-preview-classic"><TarotArtwork card={featuredCards[2]} className="tarot-deck-art-preview" /></span>
              <span className="tarot-deck-option-copy"><strong>Classic symbolism</strong></span><span className="tarot-radio" />
            </button>
            <button className={`tarot-deck-option ${deck === "modern" ? "is-selected" : ""}`} onClick={() => setDeck("modern")} aria-pressed={deck === "modern"}>
              <span className="tarot-deck-preview tarot-deck-preview-modern"><TarotArtwork card={featuredCards[2]} deck="modern" className="tarot-deck-art-preview" /></span>
              <span className="tarot-deck-option-copy"><strong>Afterglow</strong></span><span className="tarot-radio" />
            </button>
          </div>
        </section>

        <section className="mt-7" aria-label="Choose a companion for your reading">
          <div className="mb-3"><h2 className="font-serif text-2xl">Who should sit with you?</h2></div>
          {isLoading ? <div className="glass-card rounded-3xl p-5 text-sm text-muted-foreground">Setting the table…</div> : companionList.length ? (
            <div className="grid grid-cols-2 gap-3">
              {companionList.map((companion, index) => (
                <motion.button key={companion.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * .045, type: "spring", stiffness: 260, damping: 25 }} whileTap={{ scale: .97 }} onClick={() => navigate(`/tarot/${companion.id}?deck=${deck}`)} className="tarot-companion-card group">
                  <img src={companionPortraitUrl(companion.id, companion.avatarUrl)} alt={companion.name} loading={index > 3 ? "lazy" : "eager"} data-glisse-backdrop="" />
                  <Glass variant="clear" className="tarot-companion-liquid-glass" aria-hidden="true" />
                  <span className="tarot-companion-overlay" />
                  <span className="tarot-companion-copy"><strong>{companion.name}</strong><small>{companion.personality}</small><span>Choose for a reading <ArrowRight size={13} /></span></span>
                </motion.button>
              ))}
            </div>
          ) : <div className="glass-card rounded-3xl p-5"><p className="text-sm text-muted-foreground">Choose a companion first, then return here to begin a reading.</p><button className="tarot-primary-button mt-4" onClick={() => navigate("/companions")}><Compass size={16} /> Explore companions</button></div>}
        </section>
      </div>
    </AppLayout>
  );
}
