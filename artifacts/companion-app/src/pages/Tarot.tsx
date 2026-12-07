import { useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, BookOpen, ChevronRight, Compass, RotateCcw, Sparkles, Heart, MoonStar, Flame, Waves, BriefcaseBusiness, GitBranch, Flower2, Clock3, House, type LucideIcon } from "lucide-react";
import { useLocation } from "wouter";
import { useTelegram } from "@/context/TelegramContext";
import { TAROT_TOPICS, drawCards, type TarotCard, type TarotTopicId } from "@workspace/tarot";
import { getCardLongRead, TAROT_SOURCE } from "@/tarot/lore";
import { AppLayout } from "@/components/layout/AppLayout";
import { TarotArtwork } from "@/components/TarotArtwork";

type Phase = "topic" | "loading" | "reveal";
type RevealMode = "turn" | "scratch";
type DeckStyle = "classic" | "modern";

interface DrawnCard extends TarotCard {
  position: string;
  reversed: boolean;
}

interface TarotReadingResult {
  companionId: string;
  companionName: string;
  topicLabel: string;
  cards: DrawnCard[];
  readingText: string;
  affinityGain: number;
}

function formatName(id: string) {
  return id.split(/[-_]/).filter(Boolean).map((part) => part[0]?.toUpperCase() + part.slice(1)).join(" ") || "Your companion";
}

function makeLocalReading(companionId: string, topicId: TarotTopicId, count: 3 | 5, recentSpreads: Set<string>): TarotReadingResult {
  let cards = drawCards(count) as DrawnCard[];
  const signature = () => cards.map((card) => card.name).sort().join("|");
  for (let attempt = 0; attempt < 12 && recentSpreads.has(signature()); attempt += 1) {
    cards = drawCards(count) as DrawnCard[];
  }
  return {
    companionId,
    companionName: formatName(companionId),
    topicLabel: TAROT_TOPICS.find((topic) => topic.id === topicId)?.label ?? "Your question",
    cards,
    affinityGain: 0,
    readingText: cards.map((card) => {
      const meaning = card.reversed ? card.meaningReversed : card.meaningUpright;
      return `${card.position} — ${card.name}${card.reversed ? " (reversed)" : ""}: ${meaning} ${card.romanticFlavor}`;
    }).join("\n\n"),
  };
}

function ScratchCanvas({ onProgress, onComplete }: { onProgress: (value: number) => void; onComplete: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const scratchedTiles = useRef(new Set<number>());
  const isDrawing = useRef(false);
  const completed = useRef(false);

  const prepareCanvas = (canvas: HTMLCanvasElement) => {
    const rect = canvas.getBoundingClientRect();
    const scale = window.devicePixelRatio || 1;
    canvas.width = Math.max(1, Math.round(rect.width * scale));
    canvas.height = Math.max(1, Math.round(rect.height * scale));
    const context = canvas.getContext("2d");
    if (!context) return;
    context.scale(scale, scale);
    const foil = context.createLinearGradient(0, 0, rect.width, rect.height);
    foil.addColorStop(0, "#27233b");
    foil.addColorStop(0.52, "#67384f");
    foil.addColorStop(1, "#243e48");
    context.fillStyle = foil;
    context.fillRect(0, 0, rect.width, rect.height);
    context.globalAlpha = 0.3;
    context.strokeStyle = "#f4d8e7";
    context.lineWidth = 1;
    for (let x = -rect.height; x < rect.width + rect.height; x += 12) {
      context.beginPath();
      context.moveTo(x, 0);
      context.lineTo(x + rect.height, rect.height);
      context.stroke();
    }
    context.globalAlpha = 1;
  };

  const scratchAt = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas || !isDrawing.current || completed.current) return;
    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const context = canvas.getContext("2d");
    if (!context) return;
    context.save();
    context.globalCompositeOperation = "destination-out";
    context.beginPath();
    context.arc(x, y, 17, 0, Math.PI * 2);
    context.fill();
    context.restore();

    const column = Math.min(7, Math.max(0, Math.floor((x / rect.width) * 8)));
    const row = Math.min(9, Math.max(0, Math.floor((y / rect.height) * 10)));
    scratchedTiles.current.add(row * 8 + column);
    const progress = scratchedTiles.current.size / 80;
    onProgress(progress);
    if (progress >= 0.38) {
      completed.current = true;
      onComplete();
    }
  };

  return <canvas ref={(node) => { if (node && canvasRef.current !== node) { canvasRef.current = node; requestAnimationFrame(() => prepareCanvas(node)); } }} className="tarot-scratch-canvas" aria-hidden="true" onPointerDown={(event) => { isDrawing.current = true; event.currentTarget.setPointerCapture(event.pointerId); scratchAt(event); }} onPointerMove={scratchAt} onPointerUp={() => { isDrawing.current = false; }} onPointerCancel={() => { isDrawing.current = false; }} />;
}

function CardBack({ mode, progress, onProgress, onScratchComplete, revealed }: { mode: RevealMode; progress: number; onProgress: (value: number) => void; onScratchComplete: () => void; revealed: boolean }) {
  return (
    <div className="tarot-card-back">
      <span className="tarot-card-roman">✧</span><Sparkles size={26} strokeWidth={1.2} /><span className="tarot-card-back-title">THE READING</span>
      <span className="tarot-card-back-hint">{mode === "scratch" ? "Gently brush away the veil" : "Turn when you feel ready"}</span>
      {mode === "scratch" && !revealed && <ScratchCanvas onProgress={onProgress} onComplete={onScratchComplete} />}
      {mode === "scratch" && !revealed && <span className="tarot-scratch-progress" style={{ width: `${Math.max(8, progress * 100)}%` }} />}
    </div>
  );
}

const topicMarks: LucideIcon[] = [Heart, Flame, BriefcaseBusiness, Compass, GitBranch, Flower2, Waves, Clock3, MoonStar, House];
function CardFace({ card, deck }: { card: DrawnCard; deck: DeckStyle }) {
  const meaning = card.reversed ? card.meaningReversed : card.meaningUpright;
  const symbolism = getCardLongRead(card, card.reversed);
  return (
    <div className={`tarot-card-face tarot-card-face-${deck} suit-${card.suit ?? "major"}`}>
      <div className="tarot-card-face-rule" />
      <div className="tarot-card-face-header"><span>{card.arcana === "major" ? String(card.number ?? 0).padStart(2, "0") : card.suit}</span><span>{card.position}</span></div>
      <div className="tarot-card-illustration">
        <TarotArtwork card={card} deck={deck} className="tarot-card-art" />
        <small>{(card.keywords[0] ?? "INSIGHT").toUpperCase()}</small>
      </div>
      <h3>{card.name}{card.reversed ? <span className="tarot-reversed-label"> · reversed</span> : null}</h3>
      <p className="tarot-card-short-meaning">{meaning}</p>
      <details className="tarot-card-lore"><summary><BookOpen size={13} /> Open the long read</summary><p>{symbolism.symbolism}</p><p>{symbolism.reading}</p><p>{symbolism.reflection}</p></details>
    </div>
  );
}

function FanCard({ card, index, total, selectedIndex, revealed, deck, onSelect }: { card: DrawnCard; index: number; total: number; selectedIndex: number | null; revealed: boolean; deck: DeckStyle; onSelect: (index: number) => void }) {
  const offset = index - (total - 1) / 2;
  const selected = selectedIndex === index;
  const meaning = card.reversed ? card.meaningReversed : card.meaningUpright;
  return (
    <motion.div
      role="button"
      tabIndex={0}
      aria-pressed={selected}
      aria-label={revealed ? `${card.name}, ${card.position}, ${card.reversed ? "reversed" : "upright"}` : `Draw ${card.position} card`}
      className={`tarot-fan-card ${selected ? "is-selected" : ""} ${revealed ? "is-revealed" : ""}`}
      initial={{ opacity: 0, y: 42, scale: 0.82 }}
      animate={{
        x: selected ? 0 : offset * (total === 5 ? 43 : 50),
        y: selected ? -54 : Math.abs(offset) * 7,
        rotate: selected ? 0 : offset * (total === 5 ? 7 : 9),
        scale: selected ? 1.14 : revealed ? 0.78 : 1,
        opacity: selected ? 1 : selectedIndex === null ? 1 : revealed ? 0.36 : 0.48,
        filter: selected || selectedIndex === null ? "blur(0px)" : "blur(5px)",
      }}
      transition={{ type: "spring", stiffness: 190, damping: 23, delay: selectedIndex === null ? index * 0.055 : 0 }}
      style={{ zIndex: selected ? 90 : revealed ? 40 + index : index + 1 }}
      onClick={(event) => {
        if ((event.target as HTMLElement).closest("summary")) return;
        onSelect(index);
      }}
      onKeyDown={(event) => {
        if ((event.target as HTMLElement).closest("summary")) return;
        if (event.key === "Enter" || event.key === " ") { event.preventDefault(); onSelect(index); }
      }}
    >
      <motion.div className="tarot-fan-card-inner" animate={{ rotateY: revealed ? 180 : 0 }} transition={{ duration: 0.68, ease: [0.18, 0.78, 0.22, 1] }}>
        <div className="tarot-fan-card-side tarot-fan-card-back"><CardBack mode="turn" progress={0} onProgress={() => undefined} onScratchComplete={() => undefined} revealed={revealed} /></div>
        <div className="tarot-fan-card-side tarot-fan-card-front"><CardFace card={card} deck={deck} /></div>
      </motion.div>
      {!revealed && <span className="tarot-fan-card-index">{String(index + 1).padStart(2, "0")}</span>}
    </motion.div>
  );
}

function FanSpread({ cards, deck, selectedIndex, revealedIndices, onSelect }: { cards: DrawnCard[]; deck: DeckStyle; selectedIndex: number | null; revealedIndices: number[]; onSelect: (index: number) => void }) {
  return (
    <div className={`tarot-card-spread tarot-fan-spread ${cards.length === 5 ? "is-five" : "is-three"} ${selectedIndex !== null ? "has-selection" : ""}`}>
      {cards.map((card, index) => <FanCard key={`${card.name}-${index}`} card={card} index={index} total={cards.length} selectedIndex={selectedIndex} revealed={revealedIndices.includes(index)} deck={deck} onSelect={onSelect} />)}
    </div>
  );
}

export default function TarotPage({ companionId }: { companionId: string }) {
  const { haptic } = useTelegram();
  const [, navigate] = useLocation();
  const deck: DeckStyle = new URLSearchParams(window.location.search).get("deck") === "modern" ? "modern" : "classic";
  const [phase, setPhase] = useState<Phase>("topic");
  const [selectedTopic, setSelectedTopic] = useState<TarotTopicId | null>(null);
  const [result, setResult] = useState<TarotReadingResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [previewReading, setPreviewReading] = useState(false);
  const recentPreviewSpreads = useRef<string[]>([]);
  const [selectedCardIndex, setSelectedCardIndex] = useState<number | null>(null);\n  const [revealedIndices, setRevealedIndices] = useState<number[]>([]);
  const [spreadCount, setSpreadCount] = useState<3 | 5>(3);
  const [revealMode, setRevealMode] = useState<RevealMode>("turn");
  const companionName = result?.companionName ?? formatName(companionId);
  const allFlipped = result ? revealedIndices.length >= result.cards.length : false;
  const createPreviewReading = (topicId: TarotTopicId) => {
    const reading = makeLocalReading(companionId, topicId, spreadCount, new Set(recentPreviewSpreads.current));
    recentPreviewSpreads.current = [...recentPreviewSpreads.current, reading.cards.map((card) => card.name).sort().join("|")].slice(-10);
    return reading;
  };

  const handleTopicSelect = async (topicId: TarotTopicId) => {
    haptic("medium");
    setSelectedTopic(topicId);
    setPhase("loading");
    setError(null);
    setPreviewReading(false);
    setSelectedCardIndex(null);\n    setRevealedIndices([]);
    try {
      const response = await fetch(`${import.meta.env.BASE_URL}api/tarot/reading`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ companionId, topic: topicId, spreadType: spreadCount === 5 ? "five_card" : "three_card" }),
      });
      if (!response.ok) throw new Error("The API preview is unavailable.");
      const data = await response.json() as TarotReadingResult;
      setResult(data.cards?.length ? data : createPreviewReading(topicId));
    } catch {
      // Keep the complete ritual usable in frontend-only previews with no API or LLM.
      setResult(createPreviewReading(topicId));
      setPreviewReading(true);
    }
    setPhase("reveal");
  };

  const reset = () => {
    haptic("light");
    setPhase("topic"); setSelectedTopic(null); setResult(null); setSelectedCardIndex(null); setRevealedIndices([]); setError(null);
  };

  return (
    <AppLayout>
    <div className={`tarot-page tarot-experience tarot-deck-${deck} min-h-[100dvh] flex flex-col mx-auto relative`}>
      <header className="tarot-experience-header">
        <button type="button" onClick={() => { haptic("light"); navigate(`/conversations/${companionId}`); }} className="tarot-icon-button" aria-label="Back to chat"><ArrowLeft size={18} /></button>
        <div className="min-w-0 flex-1"><p className="tarot-eyebrow">A quiet moment with {formatName(companionId)}</p><h1 className="font-serif text-lg">The reading room</h1></div>
        <button type="button" onClick={() => navigate("/tarot/library")} className="tarot-icon-button" aria-label="Open the tarot card guide"><BookOpen size={18} /></button>
      </header>

      <main className="tarot-experience-main">
        <AnimatePresence mode="wait">
          {phase === "topic" && <motion.section key="topic" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="tarot-stage">
            <div className="tarot-stage-heading"><span className="tarot-stage-symbol"><Compass size={22} /></span><p className="tarot-eyebrow">Take a breath · bring one honest question</p><h2 className="font-serif text-3xl tracking-tight">What feels present?</h2><p>Choose the thread you want to follow. The cards offer perspective, not a fixed future.</p></div>
            <section className="tarot-settings glass-card" aria-label="Reading options">
              <div><p className="tarot-eyebrow">Spread</p><div className="tarot-segmented">{([3, 5] as const).map((count) => <button key={count} type="button" aria-pressed={spreadCount === count} onClick={() => setSpreadCount(count)}>{count} cards <small>{count === 3 ? "Past · now · next" : "A deeper cross"}</small></button>)}</div></div>
              <div><p className="tarot-eyebrow">Reveal, your way</p><div className="tarot-segmented">{(["turn", "scratch"] as const).map((mode) => <button key={mode} type="button" aria-pressed={revealMode === mode} onClick={() => setRevealMode(mode)}>{mode === "turn" ? "Turn" : "Scratch"}<small>{mode === "turn" ? "A slow, velvet flip" : "Brush away the foil"}</small></button>)}</div></div>
            </section>
            <p className="tarot-eyebrow tarot-topic-label">Choose a theme</p>
            <div className="tarot-topic-grid">{TAROT_TOPICS.map((topic, index) => {
              const TopicMark = topicMarks[index] ?? Sparkles;
              return <motion.button key={topic.id} type="button" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * .035 }} onClick={() => handleTopicSelect(topic.id)} className="tarot-topic-card"><span className="tarot-topic-index">{String(index + 1).padStart(2, "0")}</span><span className="tarot-topic-emoji" aria-hidden="true"><TopicMark size={18} strokeWidth={1.65} /></span><strong>{topic.label}</strong><small>{topic.description}</small><ChevronRight className="tarot-topic-arrow" size={15} /></motion.button>;
            })}</div>
            {error && <p role="alert" className="tarot-error">{error}</p>}
            <p className="tarot-attribution">{TAROT_SOURCE}</p>
          </motion.section>}

          {phase === "loading" && <motion.section key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="tarot-loading"><motion.span animate={{ rotate: 360 }} transition={{ duration: 9, repeat: Infinity, ease: "linear" }} className="tarot-loading-orbit"><Sparkles size={28} /></motion.span><p className="tarot-eyebrow">Shuffling with intention</p><h2 className="font-serif text-2xl">Making room for the question.</h2><p>The cards are finding their places. No answer is decided before you turn them.</p></motion.section>}

          {phase === "reveal" && result && <motion.section key="reveal" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="tarot-stage tarot-reading-stage">
            <div className="tarot-reading-title"><div><p className="tarot-eyebrow">{deck === "classic" ? "Classic symbolism · original art" : "Afterglow · contemporary color study"}</p><h2 className="font-serif text-3xl">{result.topicLabel}</h2><p>{companionName} laid the cards with you. Turn each when it feels right.</p></div><button className="tarot-back-link" onClick={() => setPhase("topic")}><ArrowLeft size={15} /> Change question</button></div>
            {previewReading && <p className="tarot-preview-note" role="status">Local preview reading · no AI or account connection required</p>}
            <FanSpread cards={result.cards} deck={deck} selectedIndex={selectedCardIndex} revealedIndices={revealedIndices} onSelect={(index) => {
              haptic("medium");
              setSelectedCardIndex(index);
              window.setTimeout(() => setRevealedIndices((current) => current.includes(index) ? current : [...current, index]), 720);
            }} />
            <p className="tarot-reveal-hint">{selectedCardIndex === null ? "Choose a card from the hand" : "The chosen card is drawn forward · choose another to continue"}</p>
            <AnimatePresence mode="wait">
              {selectedCardIndex !== null && revealedIndices.includes(selectedCardIndex) && (() => {
                const card = result.cards[selectedCardIndex];
                const longRead = getCardLongRead(card, card.reversed);
                return <motion.section key={`reading-${selectedCardIndex}`} initial={{ opacity: 0, y: 22, filter: "blur(10px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} exit={{ opacity: 0, y: 10, filter: "blur(6px)" }} transition={{ duration: 0.55, ease: [0.2, 0.75, 0.2, 1] }} className="tarot-selected-reading">
                  <p className="tarot-eyebrow">{card.position} · {card.reversed ? "Reversed" : "Upright"}</p>
                  <h3 className="font-serif text-2xl">{card.name}</h3>
                  <p className="tarot-selected-meaning">{card.reversed ? card.meaningReversed : card.meaningUpright}</p>
                  <div className="tarot-selected-keywords">{card.keywords.map((word) => <span key={word}>{word}</span>)}</div>
                  <p>{longRead.symbolism}</p>
                  <p>{longRead.reading}</p>
                  <p className="tarot-selected-reflection">{longRead.reflection}</p>
                </motion.section>;
              })()}
            </AnimatePresence>
            <AnimatePresence>{allFlipped && <motion.section initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="tarot-reading-summary">
              <div className="tarot-reading-summary-heading"><Sparkles size={16} /><div><p className="tarot-eyebrow">The thread between the cards</p><h3 className="font-serif text-xl">A reading to sit with</h3></div>{result.affinityGain > 0 && <span className="tarot-bond-pill">+{result.affinityGain} bond</span>}</div>
              <p className="tarot-reading-text">{result.readingText.replace(/\*\*(.*?)\*\*/g, "$1").replace(/\*(.*?)\*/g, "$1")}</p>
              <div className="tarot-reading-prompts">{result.cards.map((card) => <details key={card.name}><summary>{card.position} · {card.name}</summary><div><p>{getCardLongRead(card, card.reversed).symbolism}</p><p>{getCardLongRead(card, card.reversed).reading}</p><p className="tarot-reflection-copy">{getCardLongRead(card, card.reversed).reflection}</p></div></details>)}</div>
              <div className="tarot-summary-actions"><button className="tarot-primary-button" onClick={() => navigate(`/conversations/${companionId}`)}>Carry this into your chat <ChevronRight size={16} /></button><button type="button" className="tarot-secondary-button" onClick={reset}><RotateCcw size={15} /> Another reading</button><button type="button" className="tarot-text-link" onClick={() => navigate("/tarot/library")}><BookOpen size={15} /> Explore all 78 cards</button></div>
            </motion.section>}</AnimatePresence>
          </motion.section>}
        </AnimatePresence>
      </main>
    </div>
    </AppLayout>
  );
}
