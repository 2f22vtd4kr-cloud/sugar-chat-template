import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, BookOpen, Compass, Sparkles, WandSparkles } from "lucide-react";
import { useListCompanions, getListCompanionsQueryKey } from "@workspace/api-client-react";
import { AppLayout } from "@/components/layout/AppLayout";
import { companionPortraitUrl } from "@/lib/artwork";
import { companionsForPreview } from "@/lib/demo-data";
import { useLocation } from "wouter";

const riderWaiteArtwork = "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_6079-Fb8t1duUFjqSgnnyhz12QHFWiHFOND.jpeg";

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
            <p className="tarot-eyebrow">A little ritual, just for you</p>
            <h1 className="font-serif text-3xl tracking-tight">The reading room</h1>
          </div>
        </motion.header>

        <motion.section initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .06 }} className="tarot-intro glass-card">
          <img src={riderWaiteArtwork} alt="A small archive of Rider–Waite–Smith tarot cards, including the Magician, Two of Swords, Queen of Pentacles and Ace of Cups" className="tarot-intro-art" />
          <div className="tarot-intro-shade" />
          <div className="tarot-intro-copy">
            <p className="tarot-eyebrow">78 cards · your own interpretation</p>
            <h2 className="font-serif text-2xl leading-tight sm:text-3xl">The cards aren&apos;t answers.<br />They&apos;re better questions.</h2>
            <p className="max-w-sm text-sm leading-relaxed text-white/70">A thoughtful, companion-led pause. Explore the classic illustrated tradition or a contemporary color study, then open the symbolism only as far as you want to go.</p>
          </div>
          <div className="tarot-intro-foot"><span>MAJOR ARCANA</span><span>MINOR ARCANA</span><span>REFLECTION, NOT FORTUNE</span></div>
        </motion.section>

        <section className="mt-7" aria-label="Choose a deck">
          <div className="mb-3 flex items-end justify-between"><div><p className="tarot-eyebrow">Choose your atmosphere</p><h2 className="font-serif text-2xl">Two ways in</h2></div><button className="tarot-text-link" onClick={() => navigate("/tarot/library")}><BookOpen size={15} /> Card guide</button></div>
          <div className="tarot-deck-choices">
            <button className={`tarot-deck-option ${deck === "classic" ? "is-selected" : ""}`} onClick={() => setDeck("classic")} aria-pressed={deck === "classic"}>
              <span className="tarot-deck-preview tarot-deck-preview-classic"><span>XVII</span><Sparkles size={23} /><small>THE STAR</small></span>
              <span className="tarot-deck-option-copy"><strong>The classic</strong><small>Rider–Waite–Smith · 1909</small></span><span className="tarot-radio" />
            </button>
            <button className={`tarot-deck-option ${deck === "modern" ? "is-selected" : ""}`} onClick={() => setDeck("modern")} aria-pressed={deck === "modern"}>
              <span className="tarot-deck-preview tarot-deck-preview-modern"><span>XVII</span><Sparkles size={23} /><small>THE STAR</small></span>
              <span className="tarot-deck-option-copy"><strong>Afterglow</strong><small>Contemporary color study</small></span><span className="tarot-radio" />
            </button>
          </div>
        </section>

        <section className="mt-7" aria-label="Choose a companion for your reading">
          <div className="mb-3"><p className="tarot-eyebrow">Set the intention</p><h2 className="font-serif text-2xl">Who should sit with you?</h2><p className="mt-1 text-sm text-muted-foreground">The same cards; their own distinct point of view.</p></div>
          {isLoading ? <div className="glass-card rounded-3xl p-5 text-sm text-muted-foreground">Setting the table…</div> : companionList.length ? (
            <div className="grid grid-cols-2 gap-3">
              {companionList.map((companion, index) => (
                <motion.button key={companion.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * .045, type: "spring", stiffness: 260, damping: 25 }} whileTap={{ scale: .97 }} onClick={() => navigate(`/tarot/${companion.id}?deck=${deck}`)} className="tarot-companion-card group">
                  <img src={companionPortraitUrl(companion.id, companion.avatarUrl)} alt={companion.name} loading={index > 3 ? "lazy" : "eager"} />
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
