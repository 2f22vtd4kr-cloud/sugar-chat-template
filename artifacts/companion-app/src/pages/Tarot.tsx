import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, BookOpen, ChevronRight, Compass, RotateCcw, Shuffle, Heart, Flame, BriefcaseBusiness, GitBranch, Flower2, Waves, Clock3, House, MoonStar, type LucideIcon } from "lucide-react";
import { useLocation } from "wouter";
import { useTelegram } from "@/context/TelegramContext";
import { TAROT_TOPICS, drawCards, type TarotCard, type TarotTopicId } from "@workspace/tarot";
import { getCardLongRead, TAROT_SOURCE } from "@/tarot/lore";
import { AppLayout } from "@/components/layout/AppLayout";
import { TarotArtwork, tarotCardBackSrc } from "@/components/TarotArtwork";

type Phase = "topic" | "loading" | "reveal";
interface DrawnCard extends TarotCard { position: string; reversed: boolean; }
interface TarotReadingResult {
  companionId: string;
  companionName: string;
  topicLabel: string;
  cards: DrawnCard[];
  readingText: string;
  affinityGain: number;
}

const COMPANION_NAME = "Vivienne Sterling";
const COMPANION_AGE = 40;
const topicMarks: LucideIcon[] = [Heart, Flame, BriefcaseBusiness, Compass, GitBranch, Flower2, Waves, Clock3, MoonStar, House];

function isStaticPreviewHost(): boolean {
  if (typeof window === "undefined") return false;
  const host = window.location.hostname.toLowerCase();
  return (host.includes("-git-") && host.endsWith(".vercel.app")) || /^deploy-preview-[0-9]+--.+[.]netlify[.]app$/.test(host);
}

function makeLocalReading(companionId: string, topicId: TarotTopicId, count: 3 | 5, recent: Set<string>): TarotReadingResult {
  let cards = drawCards(count) as DrawnCard[];
  const signature = () => cards.map((card) => card.slug).sort().join("|");
  for (let attempt = 0; attempt < 12 && recent.has(signature()); attempt += 1) cards = drawCards(count) as DrawnCard[];
  return {
    companionId,
    companionName: COMPANION_NAME,
    topicLabel: TAROT_TOPICS.find((topic) => topic.id === topicId)?.label ?? "Your question",
    cards,
    affinityGain: 0,
    readingText: cards.map((card) => `${card.position} — ${card.name}${card.reversed ? " (reversed)" : ""}: ${card.reversed ? card.meaningReversed : card.meaningUpright} ${card.romanticFlavor}`).join("\n\n"),
  };
}

function CardBack() {
  return <img className="tarot-card-back-art" src={tarotCardBackSrc()} alt="Tidewake Arcana card back" draggable={false} />;
}

function CardFace({ card }: { card: DrawnCard }) {
  // The supplied artwork is already a complete 2:3 tarot face. Keep it edge-to-edge;
  // adding a second caption panel made the front physically larger than the back.
  return <div className="tarot-card-face"><TarotArtwork card={card} /></div>;
}

function FanCard({ card, cardIndex, index, total, selectedIndex, onSelect }: { card: DrawnCard; cardIndex: number; index: number; total: number; selectedIndex: number | null; onSelect: (index: number) => void }) {
  const offset = index - (total - 1) / 2;
  const selected = selectedIndex === cardIndex;
  const leaving = selectedIndex !== null && !selected;
  return (
    <motion.button
      type="button"
      className="tarot-fan-card"
      layoutId={`tidewake-card-${card.slug}`}
      aria-label={`Choose ${card.position} card`}
      disabled={selectedIndex !== null}
      initial={{ opacity: 0, y: 34, scale: 0.86 }}
      animate={leaving
        ? { x: offset * 230, y: 86 + Math.abs(offset) * 16, rotate: offset * 16, scale: 0.55, opacity: 0, filter: "blur(8px)" }
        : selected
          ? { x: 0, y: -18, rotate: 0, scale: 1.12, opacity: 1, filter: "blur(0px)" }
          : { x: offset * (total === 5 ? 49 : 62), y: Math.abs(offset) * 12, rotate: offset * (total === 5 ? 7 : 9), scale: 1, opacity: 1, filter: "blur(0px)" }}
      transition={{ duration: 0.68, ease: [0.2, 0.82, 0.2, 1], delay: selectedIndex === null ? index * 0.055 : 0 }}
      style={{ zIndex: total - Math.abs(Math.round(offset)) }}
      onClick={() => onSelect(cardIndex)}
    >
      <CardBack />
      <span className="tarot-fan-index">{String(index + 1).padStart(2, "0")}</span>
    </motion.button>
  );
}

function FanSpread({ cards, selectedIndex, hiddenIndices, onSelect }: { cards: DrawnCard[]; selectedIndex: number | null; hiddenIndices: number[]; onSelect: (index: number) => void }) {
  const visible = cards.map((card, cardIndex) => ({ card, cardIndex })).filter(({ cardIndex }) => !hiddenIndices.includes(cardIndex));
  return <div className={`tarot-card-spread tarot-fan-spread ${visible.length > 3 ? "is-five" : "is-three"}`}>
    {visible.map(({ card, cardIndex }, index) => <FanCard key={`${card.slug}-${cardIndex}`} card={card} cardIndex={cardIndex} index={index} total={visible.length} selectedIndex={selectedIndex} onSelect={onSelect} />)}
  </div>;
}

function FocusedCard({ card, onRevealed }: { card: DrawnCard; onRevealed: () => void }) {
  const reduceMotion = useReducedMotion();
  const [readyToFlip, setReadyToFlip] = useState(false);
  const didReveal = useRef(false);
  return (
    <motion.div
      className="tarot-focus-card"
      layoutId={`tidewake-card-${card.slug}`}
      initial={{ opacity: 1, y: 34, scale: 0.88, rotate: -2, rotateX: 9 }}
      animate={{ opacity: 1, y: 0, scale: 1, rotate: 0, rotateX: 0 }}
      transition={reduceMotion ? { duration: 0.01 } : { duration: 0.72, ease: [0.2, 0.82, 0.2, 1] }}
      onAnimationComplete={() => setReadyToFlip(true)}
      aria-label={`${card.name}, chosen card`}
    >
      <motion.div
        className="tarot-flip-inner"
        animate={{ rotateY: readyToFlip ? 180 : 0 }}
        transition={reduceMotion ? { duration: 0.01 } : { duration: 1.28, ease: [0.2, 0.82, 0.2, 1] }}
        onAnimationComplete={() => {
          if (readyToFlip && !didReveal.current) {
            didReveal.current = true;
            onRevealed();
          }
        }}
      >
        <div className="tarot-flip-side tarot-flip-back"><CardBack /></div>
        <div className="tarot-flip-side tarot-flip-front"><CardFace card={card} /></div>
      </motion.div>
    </motion.div>
  );
}

function SelectedReading({ card, onNext, isLast, onReset, onChat }: { card: DrawnCard; onNext: () => void; isLast: boolean; onReset: () => void; onChat: () => void }) {
  const longRead = getCardLongRead(card, card.reversed);
  return (
    <motion.section className="tarot-selected-reading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}>
      <p className="tarot-selected-position">{card.position} · {card.reversed ? "Reversed" : "Upright"}</p>
      <h2>{card.name}</h2>
      <p className="tarot-selected-meaning">{card.reversed ? card.meaningReversed : card.meaningUpright}</p>
      <div className="tarot-selected-keywords">{card.keywords.map((word) => <span key={word}>{word}</span>)}</div>
      <p>{longRead.symbolism}</p>
      <p>{longRead.reading}</p>
      <p className="tarot-selected-reflection">{longRead.reflection}</p>
      <div className="tarot-focus-actions">
        {!isLast ? <button type="button" className="tarot-primary-button" onClick={onNext}>Reveal next card <ChevronRight size={16} /></button> : <button type="button" className="tarot-primary-button" onClick={onChat}>Take this reading to chat <ChevronRight size={16} /></button>}
        <button type="button" className="tarot-secondary-button" onClick={onReset}><RotateCcw size={15} /> New reading</button>
      </div>
    </motion.section>
  );
}

export default function TarotPage({ companionId }: { companionId: string }) {
  const { haptic } = useTelegram();
  const [, navigate] = useLocation();
  const [phase, setPhase] = useState<Phase>("topic");
  const [result, setResult] = useState<TarotReadingResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [previewReading, setPreviewReading] = useState(false);
  const [selectedTopic, setSelectedTopic] = useState<TarotTopicId | null>(null);
  const [selectedCardIndex, setSelectedCardIndex] = useState<number | null>(null);
  const [focusReady, setFocusReady] = useState(false);
  const [revealedIndices, setRevealedIndices] = useState<number[]>([]);
  const [spreadCount, setSpreadCount] = useState<3 | 5>(3);
  const recentPreviewSpreads = useRef<string[]>([]);
  const isFocused = selectedCardIndex !== null && phase === "reveal";
  useEffect(() => {
    if (selectedCardIndex === null) { setFocusReady(false); return; }
    setFocusReady(false);
    const timer = window.setTimeout(() => setFocusReady(true), 760);
    return () => window.clearTimeout(timer);
  }, [selectedCardIndex]);
  const allRevealed = Boolean(result && revealedIndices.length >= result.cards.length);
  const selectedCard = selectedCardIndex !== null ? result?.cards[selectedCardIndex] ?? null : null;
  const isCardRevealed = selectedCardIndex !== null && revealedIndices.includes(selectedCardIndex);
  const isLast = selectedCardIndex !== null && result ? revealedIndices.length >= result.cards.length : false;

  const createPreviewReading = (topicId: TarotTopicId) => {
    const reading = makeLocalReading(companionId, topicId, spreadCount, new Set(recentPreviewSpreads.current));
    recentPreviewSpreads.current = [...recentPreviewSpreads.current, reading.cards.map((card) => card.slug).sort().join("|")].slice(-10);
    return reading;
  };

  const handleTopicSelect = async (topicId: TarotTopicId) => {
    haptic("medium");
    setSelectedTopic(topicId);
    setPhase("loading");
    setError(null);
    setPreviewReading(false);
    setSelectedCardIndex(null);
    setRevealedIndices([]);
    try {
      const response = await fetch(`${import.meta.env.BASE_URL}api/tarot/reading`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ companionId: "vivienne-sterling", topic: topicId, spreadType: spreadCount === 5 ? "five_card" : "three_card" }),
      });
      if (!response.ok) throw new Error("The reading service is unavailable");
      const data = await response.json() as TarotReadingResult;
      setResult(data.cards?.length ? data : createPreviewReading(topicId));
    } catch (requestError) {
      if (isStaticPreviewHost()) {
        setResult(createPreviewReading(topicId));
        setPreviewReading(true);
        setPhase("reveal");
        return;
      }
      setResult(null);
      setError(requestError instanceof Error ? requestError.message : "The reading service is unavailable. Please try again.");
      setPhase("topic");
      return;
    }
    setPhase("reveal");
  };

  const reset = () => {
    haptic("light");
    setPhase("topic");
    setSelectedTopic(null);
    setResult(null);
    setSelectedCardIndex(null);
    setRevealedIndices([]);
    setError(null);
  };

  const revealNext = () => {
    if (!result) return;
    const next = result.cards.findIndex((_, index) => !revealedIndices.includes(index));
    if (next >= 0) {
      haptic("medium");
      setSelectedCardIndex(next);
    }
  };

  return (
    <AppLayout showNavigation={!isFocused}>
      <div className={`tarot-page tarot-experience tarot-deck-sugar min-h-[100dvh] flex flex-col mx-auto relative ${isFocused ? "is-card-focused" : ""}`}>
        {!isFocused && <header className="tarot-experience-header">
          <button type="button" onClick={() => { haptic("light"); navigate("/tarot"); }} className="tarot-icon-button" aria-label="Back to tarot"><ArrowLeft size={18} /></button>
          <div className="tarot-companion-context"><span>{COMPANION_NAME}</span><small>Age {COMPANION_AGE}</small></div>
          <button type="button" onClick={() => navigate("/tarot/library")} className="tarot-icon-button" aria-label="Open the card guide"><BookOpen size={18} /></button>
        </header>}

        <main className="tarot-experience-main">
          <AnimatePresence mode="wait">
            {phase === "topic" && <motion.section key="topic" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="tarot-stage">
              <div className="tarot-stage-heading"><span className="tarot-stage-symbol"><Compass size={20} /></span><p className="tarot-eyebrow">Bring one honest question</p><p className="tarot-question-copy">What feels present?</p><p>Choose a theme. The cards offer perspective, not a fixed future.</p></div>
              <section className="tarot-settings" aria-label="Reading options">
                <p className="tarot-eyebrow">Spread</p>
                <div className="tarot-segmented">{([3, 5] as const).map((count) => <button key={count} type="button" aria-pressed={spreadCount === count} onClick={() => setSpreadCount(count)}><strong>{count} cards</strong><small>{count === 3 ? "Past · present · next" : "A deeper cross"}</small></button>)}</div>
              </section>
              <p className="tarot-eyebrow tarot-topic-label">Choose a theme</p>
              <div className="tarot-topic-grid">{TAROT_TOPICS.map((topic, index) => {
                const TopicMark = topicMarks[index] ?? Compass;
                return <motion.button key={topic.id} type="button" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: index * .018, duration: .16 }} onClick={() => handleTopicSelect(topic.id)} className="tarot-topic-card"><span className="tarot-topic-icon"><TopicMark size={17} strokeWidth={1.6} /></span><strong>{topic.label}</strong><small>{topic.description}</small><ChevronRight className="tarot-topic-arrow" size={15} /></motion.button>;
              })}</div>
              {error && <p role="alert" className="tarot-error">{error}</p>}
            </motion.section>}

            {phase === "loading" && <motion.section key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="tarot-loading"><span className="tarot-loading-orbit"><Shuffle size={20} strokeWidth={1.5} /></span><p className="tarot-eyebrow">Shuffling with intention</p><p className="tarot-loading-copy">Making room for the question</p><p>The cards are finding their places. No answer is decided before you turn them.</p></motion.section>}

            {phase === "reveal" && result && <motion.section key="reveal" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="tarot-stage tarot-reading-stage">
              {!isFocused && <div className="tarot-reading-title"><p className="tarot-eyebrow">{COMPANION_NAME} · Age {COMPANION_AGE}</p><p className="tarot-topic-title">{result.topicLabel}</p><p>Choose one card from the hand.</p></div>}
              {previewReading && !isFocused && <p className="tarot-preview-note" role="status">Preview reading · no account connection required</p>}
              <div className={`tarot-spread-layer ${isFocused ? "is-focused" : ""}`}>
                <FanSpread
                  cards={result.cards}
                  selectedIndex={focusReady ? null : selectedCardIndex}
                  hiddenIndices={focusReady && selectedCardIndex !== null
                    ? [...revealedIndices, selectedCardIndex]
                    : revealedIndices.filter((index) => index !== selectedCardIndex)}
                  onSelect={(index) => { haptic("medium"); setSelectedCardIndex(index); }}
                />
                {selectedCardIndex === null && <p className="tarot-reveal-hint">Choose a card to reveal it</p>}
              </div>
              <AnimatePresence>
                {selectedCardIndex !== null && focusReady && selectedCard ? (
                  <motion.div key={`focus-${selectedCard.slug}`} className="tarot-focus-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.72, ease: [0.2, 0.82, 0.2, 1] }}>
                    <div className="tarot-focus-content">
                      <div className="tarot-focus-heading">
                        <p className="tarot-eyebrow">{COMPANION_NAME} · Age {COMPANION_AGE}</p>
                        <h2>{result.topicLabel}</h2>
                        <p className="tarot-focus-kicker">Tidewake Arcana · {String(selectedCardIndex + 1).padStart(2, "0")} / {result.cards.length}</p>
                      </div>
                      <FocusedCard key={selectedCard.slug} card={selectedCard} onRevealed={() => setRevealedIndices((current) => current.includes(selectedCardIndex) ? current : [...current, selectedCardIndex])} />
                      <AnimatePresence mode="wait">
                        {revealedIndices.includes(selectedCardIndex) && <SelectedReading key={`copy-${selectedCard.slug}`} card={selectedCard} onNext={revealNext} isLast={allRevealed} onReset={reset} onChat={() => navigate(`/conversations/${companionId}`)} />}
                      </AnimatePresence>
                      {isCardRevealed && <button type="button" className="tarot-focus-exit" onClick={() => { setSelectedCardIndex(null); setRevealedIndices([]); }}>Return to the spread</button>}
                    </div>
                  </motion.div>
                ) : null}
              </AnimatePresence>
              {selectedCardIndex === null && <button type="button" className="tarot-back-link tarot-change-question" onClick={() => { setPhase("topic"); setSelectedCardIndex(null); setRevealedIndices([]); }}><ArrowLeft size={15} /> Change question</button>}
              {allRevealed && <p className="tarot-attribution">{TAROT_SOURCE}</p>}
            </motion.section>}
          </AnimatePresence>
        </main>
      </div>
    </AppLayout>
  );
}
