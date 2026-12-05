import { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, BookOpen, Compass, Search, Sparkles, X } from "lucide-react";
import { AppLayout } from "@/components/layout/AppLayout";
import { TAROT_CARDS, type TarotCard } from "@workspace/tarot";
import { getCardLongRead, TAROT_SOURCE } from "@/tarot/lore";
import { useLocation } from "wouter";

const suitSymbols: Record<string, string> = { cups: "◔", wands: "✳", swords: "⟋", pentacles: "✧" };

function CardDetail({ card, onClose }: { card: TarotCard; onClose: () => void }) {
  const longRead = getCardLongRead(card);
  return (
    <motion.aside initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 12 }} className="tarot-detail-panel" aria-label={`${card.name} guide`}>
      <div className="flex items-start justify-between gap-3"><div><p className="tarot-eyebrow">{card.arcana === "major" ? "Major Arcana" : `${card.suit} · Minor Arcana`}</p><h3 className="font-serif text-2xl">{card.name}</h3></div><button className="tarot-icon-button" onClick={onClose} aria-label="Close card details"><X size={17} /></button></div>
      <div className="mt-4 flex flex-wrap gap-1.5">{card.keywords.map((word) => <span key={word} className="tarot-keyword">{word}</span>)}</div>
      <div className="mt-5 grid gap-3">
        <section className="tarot-meaning-block"><p className="tarot-eyebrow">Upright</p><p>{card.meaningUpright}</p></section>
        <section className="tarot-meaning-block"><p className="tarot-eyebrow">Reversed</p><p>{card.meaningReversed}</p></section>
        <section className="tarot-meaning-block"><p className="tarot-eyebrow">Reading the image</p><p>{longRead.symbolism}</p></section>
        <section className="tarot-meaning-block tarot-reflection"><p className="tarot-eyebrow">A question to carry</p><p>{longRead.reflection}</p></section>
      </div>
    </motion.aside>
  );
}

export default function TarotLibrary() {
  const [query, setQuery] = useState("");
  const [arcana, setArcana] = useState<"all" | "major" | "minor">("all");
  const [selected, setSelected] = useState<TarotCard | null>(null);
  const detailRef = useRef<HTMLDivElement>(null);
  const [, navigate] = useLocation();

  useEffect(() => {
    if (selected) detailRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [selected]);
  const cards = useMemo(() => TAROT_CARDS.filter((card) => {
    const matchesGroup = arcana === "all" || card.arcana === arcana;
    const searchable = `${card.name} ${card.suit ?? ""} ${card.keywords.join(" ")}`.toLowerCase();
    return matchesGroup && searchable.includes(query.trim().toLowerCase());
  }), [arcana, query]);

  return (
    <AppLayout>
      <div className="tarot-library p-4 pt-6 pb-10">
        <button className="tarot-back-link" onClick={() => navigate("/tarot")}><ArrowLeft size={16} /> Reading room</button>
        <motion.header initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-5 mb-5"><p className="tarot-eyebrow">Take your time · 78 cards</p><h1 className="font-serif text-3xl tracking-tight">A field guide to the cards</h1><p className="mt-2 max-w-prose text-sm leading-relaxed text-muted-foreground">Start with one image that holds your attention. The quick meaning is a foothold; the symbols and your own associations are what make a reading personal.</p></motion.header>

        <section className="tarot-source-strip mb-5">
          <div className="tarot-mark"><BookOpen size={18} /></div><div><strong>Classic symbolism, room to interpret</strong><p>A historically grounded guide to the 1909 Rider–Waite–Smith tradition.</p></div>
        </section>
        <label className="tarot-search"><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Find a card or keyword" aria-label="Search the card guide" /></label>
        <div className="tarot-filter-row" aria-label="Filter cards by arcana">{(["all", "major", "minor"] as const).map((filter) => <button key={filter} onClick={() => setArcana(filter)} aria-pressed={arcana === filter} className={arcana === filter ? "is-active" : ""}>{filter === "all" ? "All 78" : filter === "major" ? "Major arcana" : "Minor arcana"}</button>)}</div>
        <p className="mb-3 mt-4 text-xs text-muted-foreground">{cards.length} {cards.length === 1 ? "card" : "cards"}{arcana === "all" && !query ? " · 22 major + 56 minor" : " found"}</p>
        <div className="tarot-library-grid">
          {cards.map((card, index) => <motion.button key={card.name} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(index * .012, .16) }} onClick={() => setSelected(card)} className={`tarot-mini-card suit-${card.suit ?? "major"}`} aria-label={`Read ${card.name}`}>
            <span className="tarot-mini-card-number">{card.arcana === "major" ? String(card.number ?? 0).padStart(2, "0") : suitSymbols[card.suit ?? "cups"]}</span><span className="tarot-mini-card-glyph">{card.arcana === "major" ? <Sparkles size={22} /> : suitSymbols[card.suit ?? "cups"]}</span><strong>{card.name}</strong><small>{card.keywords.slice(0, 2).join(" · ")}</small>
          </motion.button>)}
        </div>
        {cards.length === 0 && <div className="tarot-detail-panel mt-3 text-sm text-muted-foreground">No card matches that search. Try a suit, a name, or a broader keyword.</div>}

        <AnimatePresence>{selected && <div ref={detailRef}><CardDetail card={selected} onClose={() => setSelected(null)} /></div>}</AnimatePresence>
        <details className="tarot-reading-tips mt-6"><summary><Compass size={16} /> A gentle way to read the cards</summary><div className="tarot-tips-copy"><p><b>Beginner:</b> Ask one open question, notice the first detail in the image, then read the upright meaning. Treat a reversed card as a different emphasis or an invitation to look inward—not a bad omen.</p><p><b>Three-card spread:</b> Read past, present, and possible next step as one conversation. Position changes the role of a card; it does not override the question or your lived context.</p><p><b>Experienced reader:</b> Look for suit balance, repeated numbers, and the relation between images before reaching for a fixed keyword. Let the spread complicate—not dictate—your first interpretation.</p><p><b>Good practice:</b> Read with consent, avoid declaring a fixed future, and let the querent keep authority over their own choices. Tarot is a reflective practice, not a factual forecast.</p></div></details>
        <p className="tarot-attribution">{TAROT_SOURCE}</p>
      </div>
    </AppLayout>
  );
}
