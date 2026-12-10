import { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Search, X } from "lucide-react";
import { AppLayout } from "@/components/layout/AppLayout";
import { TAROT_CARDS, type TarotCard } from "@workspace/tarot";
import { getCardLongRead, TAROT_SOURCE } from "@/tarot/lore";
import { useLocation } from "wouter";
import { TarotArtwork } from "@/components/TarotArtwork";

function CardDetail({ card, onClose }: { card: TarotCard; onClose: () => void }) {
  const longRead = getCardLongRead(card);
  return (
    <motion.aside initial={{ opacity: 0 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="tarot-detail-panel" aria-label={`${card.name} guide`}>
      <div className="tarot-detail-banner"><div className="tarot-detail-art"><TarotArtwork card={card} /></div><div className="min-w-0"><p className="tarot-eyebrow">Major Arcana · {String(card.number + 1).padStart(2, "0")} / 22</p><h2>{card.name}</h2></div><button className="tarot-icon-button" onClick={onClose} aria-label="Close card details"><X size={17} /></button></div>
      <div className="tarot-detail-keywords">{card.keywords.map((word) => <span key={word}>{word}</span>)}</div>
      <div className="tarot-meaning-list">
        <section className="tarot-meaning-block"><p className="tarot-eyebrow">Upright</p><p>{card.meaningUpright}</p></section>
        <section className="tarot-meaning-block"><p className="tarot-eyebrow">Reversed</p><p>{card.meaningReversed}</p></section>
        <section className="tarot-meaning-block"><p className="tarot-eyebrow">Reading the image</p><p>{longRead.symbolism}</p></section>
        <section className="tarot-meaning-block"><p className="tarot-eyebrow">A question to carry</p><p>{longRead.reflection}</p></section>
      </div>
    </motion.aside>
  );
}

export default function TarotLibrary() {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<TarotCard | null>(null);
  const detailRef = useRef<HTMLDivElement>(null);
  const [, navigate] = useLocation();
  useEffect(() => { if (selected) detailRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }); }, [selected]);
  const cards = useMemo(() => TAROT_CARDS.filter((card) => `${card.name} ${card.keywords.join(" ")}`.toLowerCase().includes(query.trim().toLowerCase())), [query]);

  return (
    <AppLayout>
      <main className="tarot-library px-4 pt-4 pb-10">
        <div className="tarot-library-topline"><button className="tarot-back-link" onClick={() => navigate("/tarot")}><ArrowLeft size={16} /> Reading room</button></div>
        <label className="tarot-search mt-4"><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Find a card or theme" aria-label="Search the card guide" /></label>
        <p className="tarot-library-count">{cards.length} {cards.length === 1 ? "card" : "cards"}</p>
        <div className="tarot-library-grid">
          {cards.map((card, index) => <motion.button key={card.slug} initial={{ opacity: 0 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(index * .015, .12), duration: .18 }} onClick={() => setSelected(card)} className="tarot-mini-card" aria-label={`Read ${card.name}`}>
            <span className="tarot-mini-illustration"><TarotArtwork card={card} /></span><span className="tarot-mini-card-number">{String(card.number + 1).padStart(2, "0")}</span><strong>{card.name}</strong><small>{card.keywords.slice(0, 2).join(" · ")}</small>
          </motion.button>)}
        </div>
        {cards.length === 0 && <p className="tarot-empty-state">No card matches that search.</p>}
        <AnimatePresence>{selected && <div ref={detailRef}><CardDetail card={selected} onClose={() => setSelected(null)} /></div>}</AnimatePresence>
        <p className="tarot-attribution">{TAROT_SOURCE}</p>
      </main>
    </AppLayout>
  );
}
