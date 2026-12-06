import { useRef, useState, type PointerEvent } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Sparkles, RotateCcw, ChevronRight, Sun, Moon, Heart, Flame, MoonStar, Shuffle, Sprout, Waves, Hourglass, Orbit, House } from "lucide-react";
import { useLocation } from "wouter";
import { useTelegram } from "@/context/TelegramContext";
import { TAROT_TOPICS } from "@/tarot/cards";
import type { TarotTopicId } from "@/tarot/cards";
import { useTranslation } from "react-i18next";
import { LiquidGlassAtmosphere } from "@/components/LiquidGlassAtmosphere";

interface DrawnCard {
  name: string;
  position: string;
  reversed: boolean;
  romanticFlavor: string;
  meaningUpright: string;
  meaningReversed: string;
  arcana: string;
  suit?: string;
  keywords: string[];
}

interface TarotReadingResult {
  id: string;
  companionId: string;
  companionName: string;
  topic: string;
  topicLabel: string;
  spreadType: string;
  cards: DrawnCard[];
  readingText: string;
  affinityGain: number;
  createdAt: string;
}

type Phase = "topic" | "loading" | "reveal" | "reading";

const CARD_SUITS_SYMBOL: Record<string, string> = {
  cups: "C",
  wands: "W",
  swords: "S",
  pentacles: "P",
};

const TOPIC_ICONS: Record<TarotTopicId, typeof Heart> = {
  love_relationships: Heart,
  sexual_future: Flame,
  career_success: Sparkles,
  general_life: MoonStar,
  romantic_decision: Shuffle,
  self_growth: Sprout,
  obstacles_love: Waves,
  timing_romance: Hourglass,
  spiritual_connection: Sparkles,
  family_future: House,
};

function TopicIcon({ topicId }: { topicId: TarotTopicId }) {
  const Icon = TOPIC_ICONS[topicId];
  return <Icon className="size-4" aria-hidden="true" />;
}

function CardBack() {
  return (
    <div className="w-full h-full rounded-2xl flex items-center justify-center relative overflow-hidden"
      style={{ background: "linear-gradient(135deg, #17233e 0%, #35234f 48%, #111827 100%)", border: "1px solid rgba(220,190,128,0.38)", boxShadow: "inset 0 1px 0 rgba(255,255,255,.12), 0 18px 36px rgba(0,0,0,.24)" }}>
      <div className="absolute inset-0" style={{ backgroundImage: "repeating-linear-gradient(45deg, rgba(228,198,142,0.10) 0px, rgba(228,198,142,0.10) 1px, transparent 1px, transparent 9px)" }} />
      <div className="w-16 h-16 rounded-full flex items-center justify-center"
        style={{ border: "2px solid rgba(228,198,142,0.65)", boxShadow: "0 0 28px rgba(164,132,211,0.28), inset 0 0 18px rgba(228,198,142,0.08)" }}>
        <Sparkles className="size-7 text-amber-100" aria-hidden="true" />
      </div>
    </div>
  );
}

function cardArtwork(card: DrawnCard) {
  if (card.suit === "cups") return { col: 0, row: 0, label: "Tidal heart" };
  if (card.suit === "wands") return { col: 2, row: 1, label: "Living flame" };
  if (card.suit === "swords") return { col: 2, row: 0, label: "Clear air" };
  if (card.suit === "pentacles") return { col: 1, row: 1, label: "Earthly gift" };
  const majorArt: Record<string, { col: number; row: number; label: string }> = {
    "The Fool": { col: 0, row: 1, label: "First light" },
    "The Magician": { col: 2, row: 1, label: "Will made real" },
    "The High Priestess": { col: 1, row: 0, label: "Inner knowing" },
    "The Empress": { col: 1, row: 1, label: "Soft abundance" },
    "The Emperor": { col: 2, row: 0, label: "Steady power" },
    "The Lovers": { col: 0, row: 0, label: "Two as one" },
    "The Chariot": { col: 2, row: 1, label: "Forward motion" },
    "Strength": { col: 0, row: 0, label: "Tender courage" },
    "Wheel of Fortune": { col: 2, row: 0, label: "The turning point" },
    "Justice": { col: 2, row: 0, label: "True balance" },
    "Death": { col: 0, row: 1, label: "Beautiful becoming" },
    "Temperance": { col: 1, row: 0, label: "A gentle blend" },
    "The Devil": { col: 0, row: 0, label: "Honest desire" },
    "The Tower": { col: 2, row: 1, label: "Truth breaks through" },
    "The Star": { col: 2, row: 1, label: "A wish remembered" },
    "The Moon": { col: 1, row: 0, label: "Dreams in motion" },
    "The Sun": { col: 2, row: 1, label: "Open-hearted joy" },
    "The World": { col: 1, row: 1, label: "A whole new cycle" },
  };
  return majorArt[card.name] ?? { col: 2, row: 0, label: "A new chapter" };
}

function CardFace({ card, visible }: { card: DrawnCard; visible: boolean }) {
  const meaning = card.reversed ? card.meaningReversed : card.meaningUpright;
  const suitSymbol = card.suit ? CARD_SUITS_SYMBOL[card.suit] ?? "M" : "M";
  const artwork = cardArtwork(card);
  const palette = card.suit === "cups"
    ? { top: "#123b47", mid: "#1c5961", bottom: "#102a39", edge: "#78c7c3", glow: "rgba(75,190,190,.20)" }
    : card.suit === "wands"
      ? { top: "#482415", mid: "#75401e", bottom: "#25140f", edge: "#e6b36b", glow: "rgba(226,160,80,.20)" }
      : card.suit === "swords"
        ? { top: "#1b3151", mid: "#344f78", bottom: "#111d32", edge: "#a8c5e8", glow: "rgba(105,160,220,.20)" }
        : card.suit === "pentacles"
          ? { top: "#263c2b", mid: "#4c663e", bottom: "#15261d", edge: "#c5d28b", glow: "rgba(150,190,110,.20)" }
          : { top: "#45203a", mid: "#71324f", bottom: "#211326", edge: "#e5a0bd", glow: "rgba(220,120,170,.20)" };

  return (
    <div className="w-full h-full rounded-2xl overflow-hidden relative"
      style={{
        background: "linear-gradient(145deg, " + palette.top + " 0%, " + palette.mid + " 58%, " + palette.bottom + " 100%)",
        border: "1px solid " + palette.edge + "88",
        boxShadow: "0 16px 32px rgba(0,0,0,.24), 0 0 28px " + palette.glow + ", inset 0 1px 0 rgba(255,255,255,.10)",
        opacity: visible ? 1 : 0,
      }}>
      <div className="absolute inset-0 p-3 flex flex-col">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[9px] uppercase tracking-[0.3em] font-bold"
            style={{ color: palette.edge }}>
            {card.position}
          </span>
          <span className="text-base">{suitSymbol}</span>
        </div>

        <h3 className="font-serif font-bold text-white text-[13px] leading-tight mb-1.5">
          {card.name}
          {card.reversed && <span className="text-rose-300 text-[10px] ml-1.5">↑↓</span>}
        </h3>

        <div className="tarot-card-art relative my-1.5 flex h-[76px] shrink-0 items-center justify-center overflow-hidden rounded-xl"
          style={{ border: "1px solid " + palette.edge + "66", background: "radial-gradient(circle at 50% 45%, " + palette.glow + ", rgba(5,5,12,.30) 72%)" }}>
          <Sparkles className="tarot-art-orbit absolute left-[17%] top-[17%] size-3" aria-hidden="true" />
          <MoonStar className="tarot-art-orbit absolute right-[15%] bottom-[14%] size-3" aria-hidden="true" />
          <span className="absolute inset-x-0 bottom-1 text-center text-[7px] uppercase tracking-[.22em]" style={{ color: palette.edge }}>{artwork.label}</span>
          <motion.span
            className="tarot-art-emblem relative -mt-1 block size-14"
            aria-label={artwork.label}
            role="img"
            style={{
              backgroundImage: `url(${import.meta.env.BASE_URL}rubber-toy-sprites.png)`,
              backgroundPosition: `${artwork.col * 50}% ${artwork.row * 100}%`,
              backgroundSize: "300% 200%",
            }}
            whileHover={{ scale: 1.12, rotate: 6 }}
          />
        </div>

        <div className="flex flex-wrap gap-1 mb-1">
          {card.keywords.slice(0, 2).map((kw) => (
            <span key={kw} className="text-[8px] uppercase tracking-wider px-1.5 py-0.5 rounded-full"
              style={{ background: "rgba(255,255,255,0.08)", color: "rgba(255,255,255,0.72)" }}>
              {kw}
            </span>
          ))}
        </div>

        <p className="text-[9px] leading-snug text-white/70 flex-1 overflow-hidden line-clamp-2">{meaning}</p>

        <div className="mt-auto pt-2 border-t border-white/5">
          <p className="text-[9px] leading-snug italic line-clamp-2"
            style={{ color: card.reversed ? "#f4c4d4" : "#f7e3bd" }}>
            {card.romanticFlavor}
          </p>
        </div>
      </div>
    </div>
  );
}

function FlipCard({ card, delay, onFlipComplete }: { card: DrawnCard; delay: number; onFlipComplete?: () => void }) {
  const [flipped, setFlipped] = useState(false);
  const [faceVisible, setFaceVisible] = useState(false);
  const [scratchProgress, setScratchProgress] = useState(0);
  const scratching = useRef(false);
  const { haptic } = useTelegram();

  const reveal = () => {
    if (flipped) return;
    haptic("medium");
    setFlipped(true);
    setTimeout(() => {
      setFaceVisible(true);
      onFlipComplete?.();
    }, 300);
  };

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (flipped) return;
    scratching.current = true;
    event.currentTarget.setPointerCapture(event.pointerId);
    haptic("light");
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!scratching.current || flipped) return;
    setScratchProgress((current) => Math.min(1, current + 0.075));
  };

  const handlePointerUp = () => {
    scratching.current = false;
    if (scratchProgress >= 0.48) reveal();
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.5, ease: [0.34, 1.56, 0.64, 1] }}
      className="relative cursor-crosshair select-none"
      style={{ perspective: "800px", touchAction: "pan-y" }}
      onClick={reveal}
      role="button"
      tabIndex={0}
      aria-label={flipped ? `Revealed card: ${card.name}` : "Scratch this tarot card to reveal it"}
      onKeyDown={(event) => { if (!flipped && (event.key === "Enter" || event.key === " ")) reveal(); }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={() => { scratching.current = false; }}
    >
      <motion.div
        animate={{ rotateY: flipped ? 180 : 0 }}
        transition={{ duration: 0.6, ease: [0.23, 1, 0.32, 1] }}
        style={{ transformStyle: "preserve-3d", height: "244px" }}
      >
        <div className="absolute inset-0" style={{ backfaceVisibility: "hidden" }}>
          <CardBack />
          {!flipped && (
            <motion.div
              className="absolute inset-0 rounded-2xl flex flex-col items-center justify-center gap-2 overflow-hidden"
              animate={{ opacity: 1 - scratchProgress * 1.7 }}
              style={{ background: "linear-gradient(135deg, rgba(210,24,69,.92), rgba(82,8,31,.94))", border: "1px solid rgba(255,255,255,.18)", boxShadow: "inset 0 1px 0 rgba(255,255,255,.24)" }}
            >
              <div className="absolute inset-0 opacity-35" style={{ backgroundImage: "repeating-linear-gradient(135deg, rgba(255,255,255,.22) 0px, rgba(255,255,255,.22) 1px, transparent 1px, transparent 7px)" }} />
              <Sparkles className="relative size-8 text-rose-100 drop-shadow-lg" aria-hidden="true" />
              <span className="relative text-[9px] font-bold tracking-[.28em] uppercase text-white/90">Reveal your card</span>
              <span className="relative text-[10px] text-white/70">Tap or trace to uncover</span>
              <div className="relative w-24 h-1 rounded-full bg-black/25 overflow-hidden">
                <motion.div className="h-full rounded-full bg-white" animate={{ width: `${scratchProgress * 100}%` }} />
              </div>
            </motion.div>
          )}
        </div>
        <div className="absolute inset-0" style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}>
          <CardFace card={card} visible={faceVisible} />
        </div>
      </motion.div>
      {!flipped && (
        <div className="absolute -bottom-5 left-0 right-0 text-center pointer-events-none">
          <span className="text-[9px] text-muted-foreground uppercase tracking-widest">Scratch to reveal · or press enter</span>
        </div>
      )}
    </motion.div>
  );
}

interface TarotPageProps {
  companionId: string;
}

export default function TarotPage({ companionId }: TarotPageProps) {
  const { t } = useTranslation();
  const { haptic } = useTelegram();
  const [, navigate] = useLocation();

  const [phase, setPhase] = useState<Phase>("topic");
  const [selectedTopic, setSelectedTopic] = useState<TarotTopicId | null>(null);
  const [result, setResult] = useState<TarotReadingResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [flippedCount, setFlippedCount] = useState(0);
  const [lightMode, setLightMode] = useState(() => document.documentElement.classList.contains("light"));
  const toggleTheme = () => {
    const next = !lightMode;
    setLightMode(next);
    document.documentElement.classList.toggle("light", next);
    try { localStorage.setItem("sugar_theme", next ? "light" : "dark"); } catch { /* storage unavailable */ }
  };

  const handleTopicSelect = async (topicId: TarotTopicId) => {
    haptic("medium");
    setSelectedTopic(topicId);
    setPhase("loading");
    setError(null);

    try {
      const res = await fetch(`${import.meta.env.BASE_URL}api/tarot/reading`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ companionId, topic: topicId, spreadType: "three_card" }),
      });

      if (!res.ok) throw new Error("Reading failed");

      const data: TarotReadingResult = await res.json();
      setResult(data);
      setPhase("reveal");
      haptic("heavy");
    } catch {
      setError("The cards couldn't be read right now. Try again.");
      setPhase("topic");
    }
  };

  const handleReset = () => {
    haptic("light");
    setPhase("topic");
    setSelectedTopic(null);
    setResult(null);
    setFlippedCount(0);
  };

  const allFlipped = result ? flippedCount >= result.cards.length : false;

  return (
    <div className="tarot-page min-h-[100dvh] flex flex-col bg-background max-w-md mx-auto relative overflow-hidden">
      <LiquidGlassAtmosphere />
      {/* Mystical ambient background */}
      <div className="fixed inset-0 pointer-events-none -z-10" aria-hidden>
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[400px] h-[300px] opacity-[0.08]"
          style={{ background: "radial-gradient(circle, hsl(280 60% 40%) 0%, hsl(348 76% 49%) 40%, transparent 70%)", filter: "blur(60px)" }} />
        <div className="absolute bottom-0 left-1/4 w-[300px] h-[200px] opacity-[0.05]"
          style={{ background: "radial-gradient(circle, hsl(348 76% 49%) 0%, transparent 70%)", filter: "blur(40px)" }} />
      </div>

      {/* Header */}
      <header className="sticky top-0 z-40 flex items-center gap-3 px-4 py-3"
        style={{ background: "rgba(10,2,6,0.85)", backdropFilter: "blur(32px)", borderBottom: "1px solid rgba(225,29,72,0.12)" }}>
        <button onClick={() => { haptic("light"); navigate(`/conversations/${companionId}`); }}
          className="w-8 h-8 rounded-xl flex items-center justify-center hover:bg-white/10 transition-colors">
          <ArrowLeft className="w-4 h-4 text-foreground" />
        </button>
        <div className="flex-1">
          <h1 className="font-serif font-semibold text-sm text-gradient-red">Tarot Reading</h1>
          <p className="text-[10px] text-muted-foreground">A mystical companion-led spread</p>
        </div>
        <div className="flex items-center gap-2"><button type="button" onClick={toggleTheme} aria-label={lightMode ? "Switch to dark mode" : "Switch to light mode"} className="liquid-glass-button w-8 h-8 rounded-full glass-card grid place-items-center text-foreground">{lightMode ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}</button><Sparkles className="size-5 text-violet-200" aria-hidden="true" /></div>
      </header>

      <main className="flex-1 overflow-y-auto px-4 py-5 pb-8">
        <AnimatePresence mode="wait">

          {/* ── TOPIC SELECTION ── */}
          {phase === "topic" && (
            <motion.div
              key="topic"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.4 }}
              className="space-y-5"
            >
              <div className="text-center space-y-2 pt-2">
                <motion.div
                  animate={{ scale: [1, 1.08, 1] }}
                  transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                  className="text-5xl mb-2"
                ><span className="tarot-hero-charm" style={{ backgroundImage: `url(${import.meta.env.BASE_URL}rubber-toy-sprites.png)` }} aria-hidden="true" /></motion.div>
                <h2 className="font-serif text-2xl text-gradient-red">What shall we explore?</h2>
                <p className="text-sm text-muted-foreground">Choose a topic and let the cards speak</p>
              </div>

              {error && (
                <div className="rounded-xl p-3 text-center text-sm text-red-400"
                  style={{ background: "rgba(225,29,72,0.08)", border: "1px solid rgba(225,29,72,0.2)" }}>
                  {error}
                </div>
              )}

              <div className="grid grid-cols-2 gap-2.5">
                {TAROT_TOPICS.map((topic, i) => (
                  <motion.button
                    key={topic.id}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: i * 0.05, type: "spring", stiffness: 300, damping: 24 }}
                    onClick={() => handleTopicSelect(topic.id)}
                    className="liquid-glass-button glass-card rounded-2xl p-3 text-left space-y-1.5 hover:brightness-125 active:scale-95 transition-all duration-150"
                    style={{ border: "1px solid rgba(225,29,72,0.15)" }}
                  >
                    <div className="flex items-center gap-1.5">
                      <span className="topic-icon"><TopicIcon topicId={topic.id} /></span>
                      <span className="text-xs font-semibold text-foreground leading-tight">{topic.label}</span>
                    </div>
                    <p className="text-[10px] text-muted-foreground leading-snug line-clamp-2">{topic.description}</p>
                  </motion.button>
                ))}
              </div>
            </motion.div>
          )}

          {/* ── LOADING ── */}
          {phase === "loading" && (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center min-h-[60vh] gap-6"
            >
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                className="text-6xl"
              ><MoonStar className="size-14 text-rose-100" aria-hidden="true" /></motion.div>
              <div className="text-center space-y-2">
                <p className="font-serif text-lg text-gradient-red">Consulting the cards...</p>
                <p className="text-sm text-muted-foreground">
                  {TAROT_TOPICS.find(t => t.id === selectedTopic)?.label}
                </p>
              </div>
              <div className="flex gap-2">
                {[0, 1, 2].map((i) => (
                  <motion.div
                    key={i}
                    animate={{ opacity: [0.3, 1, 0.3], y: [0, -6, 0] }}
                    transition={{ duration: 1.2, delay: i * 0.2, repeat: Infinity }}
                    className="w-1.5 h-1.5 rounded-full"
                    style={{ background: "hsl(348 76% 49%)" }}
                  />
                ))}
              </div>
            </motion.div>
          )}

          {/* ── CARD REVEAL ── */}
          {phase === "reveal" && result && (
            <motion.div
              key="reveal"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-5"
            >
              <div className="text-center space-y-1 pt-1">
                <div className="flex items-center justify-center gap-2">
                  {selectedTopic && <span className="topic-icon"><TopicIcon topicId={selectedTopic} /></span>}
                  <h2 className="font-serif text-lg text-gradient-red">{result.topicLabel}</h2>
                </div>
                <p className="text-xs text-muted-foreground">
                  {result.companionName} has laid your cards — tap each to reveal
                </p>
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                {result.cards.map((card, i) => (
                  <FlipCard
                    key={card.name}
                    card={card}
                    delay={i * 0.18}
                    onFlipComplete={() => setFlippedCount((c) => c + 1)}
                  />
                ))}
              </div>

              <AnimatePresence>
                {allFlipped && (
                  <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3, type: "spring", stiffness: 250, damping: 22 }}
                    className="space-y-3"
                  >
                    <div className="rounded-2xl p-4 space-y-3"
                      style={{ background: "rgba(225,29,72,0.06)", border: "1px solid rgba(225,29,72,0.18)" }}>
                      <div className="flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-primary" />
                        <span className="text-xs font-bold uppercase tracking-widest text-primary">Reading</span>
                        <span className="ml-auto text-[10px] text-muted-foreground flex items-center gap-1">
                          +{result.affinityGain} <Heart className="size-3 fill-current" aria-hidden="true" /> bond
                        </span>
                      </div>
                      <p className="text-sm leading-relaxed text-foreground/90 whitespace-pre-line">
                        {result.readingText.replace(/\*\*(.*?)\*\*/g, "$1").replace(/\*(.*?)\*/g, "$1")}
                      </p>
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={() => navigate(`/conversations/${companionId}`)}
                        className="liquid-glass-button flex-1 h-11 rounded-2xl font-semibold text-sm flex items-center justify-center gap-2 text-white"
                        style={{ background: "linear-gradient(135deg, hsl(348 76% 49%), hsl(351 88% 62%))", boxShadow: "0 0 20px rgba(225,29,72,0.3)" }}
                      >
                        Continue with {result.companionName}
                        <ChevronRight className="w-4 h-4" />
                      </button>
                      <button
                        onClick={handleReset}
                        className="w-11 h-11 rounded-2xl flex items-center justify-center"
                        style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)" }}
                      >
                        <RotateCcw className="w-4 h-4 text-muted-foreground" />
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}

        </AnimatePresence>
      </main>
    </div>
  );
}
