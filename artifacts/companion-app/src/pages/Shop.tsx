import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { useTelegram } from "@/context/TelegramContext";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import { getGetMeQueryKey } from "@workspace/api-client-react";
import {
  Coins,
  Package,
  Zap,
  Flame,
  LayoutGrid,
  Heart,
  Sparkles,
  Crown,
  Smile,
  ShoppingBag,
  Star,
} from "lucide-react";
import { AppLayout } from "@/components/layout/AppLayout";
import { shopArtworkUrl } from "@/lib/artwork";

// ── Types ─────────────────────────────────────────────────────────────────────
interface ShopItem {
  id: string;
  name: string;
  emoji: string;
  description: string;
  creditsCost: number;
  starsCost?: number;
  baseCreditsCost: number;
  category: "romantic" | "spicy" | "kinky" | "luxury" | "playful";
  gradient: string;
  affinityGain: number;
  flashSaleActive?: boolean;
  flashDiscountPct?: number;
}

interface PurchaseResult {
  success: boolean;
  item: ShopItem;
  newCreditBalance: number;
  purchaseId: string;
  flashSaleApplied: boolean;
  discountPct: number;
}

// ── Item Art — editorial product photography with a designed fallback ───────
function ItemArt({
  itemId,
  emoji,
  gradient,
  compact = false,
}: {
  itemId: string;
  emoji: string;
  gradient: string;
  compact?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  const artwork = shopArtworkUrl(itemId);
  const showPhoto = Boolean(artwork) && !failed;
  return (
    <div
      className={`shop-art-surface relative isolate overflow-hidden ${compact ? "h-16 w-16 rounded-2xl" : "h-36 w-full rounded-t-[22px]"}`}
      style={{ background: `linear-gradient(${gradient})` }}
    >
      {showPhoto ? (
        <img
          src={artwork!}
          alt={itemId.replace(/_/g, " ")}
          loading="lazy"
          onError={() => setFailed(true)}
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
      ) : (
        <>
          <div className="absolute -right-8 -top-10 h-36 w-36 rounded-full border border-white/25" />
          <div className="absolute -bottom-16 -left-5 h-36 w-36 rounded-full border border-white/20" />
          <span
            className={`absolute inset-0 grid place-items-center select-none drop-shadow-xl ${compact ? "text-3xl" : "text-6xl"}`}
            aria-hidden="true"
          >
            {emoji}
          </span>
        </>
      )}
      <div className="absolute inset-0 pointer-events-none bg-gradient-to-t from-black/35 via-transparent to-white/10" />
      {!compact && (
        <span className="absolute bottom-3 left-3 rounded-full border border-white/25 bg-black/25 px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[.18em] text-white/90 backdrop-blur-md">
          Sugar boutique
        </span>
      )}
    </div>
  );
}

// ── Flash badge ───────────────────────────────────────────────────────────────
function FlashBadge({ pct }: { pct: number }) {
  return (
    <motion.span
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wide flash-badge flash-pulse"
    >
      <Zap className="w-2 h-2" />-{Math.round(pct * 100)}%
    </motion.span>
  );
}

// ── Category tabs ─────────────────────────────────────────────────────────────
const TABS = [
  { id: "all", label: "All", icon: LayoutGrid },
  { id: "romantic", label: "Romantic", icon: Heart },
  { id: "spicy", label: "Spicy", icon: Flame },
  { id: "kinky", label: "Kinky", icon: Sparkles },
  { id: "luxury", label: "Luxury", icon: Crown },
  { id: "playful", label: "Playful", icon: Smile },
] as const;
type Tab = (typeof TABS)[number]["id"];

const CATEGORY_ACCENTS: Record<Exclude<Tab, "all">, string> = {
  romantic: "#f08b9c",
  spicy: "#c78bdf",
  kinky: "#e3a16c",
  luxury: "#e8c477",
  playful: "#7dcbb8",
};
const TAB_ACCENTS: Record<Tab, string> = {
  all: "#f1e8ea",
  ...CATEGORY_ACCENTS,
};

// ── Item card ─────────────────────────────────────────────────────────────────
function ItemCard({ item, onClick }: { item: ShopItem; onClick: () => void }) {
  const isDiscounted =
    item.flashSaleActive && item.creditsCost < item.baseCreditsCost;
  const categoryAccent = CATEGORY_ACCENTS[item.category];

  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      whileTap={{ scale: 0.96 }}
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onClick();
        }
      }}
      className="shop-item-card group relative rounded-[22px] overflow-hidden cursor-pointer active:opacity-90 transition-transform duration-300 hover:-translate-y-1"
      style={{
        background: "rgba(255,255,255,0.04)",
        border: `1px solid ${categoryAccent}44`,
      }}
    >
      <ItemArt itemId={item.id} emoji={item.emoji} gradient={item.gradient} />
      {isDiscounted && item.flashDiscountPct && (
        <div className="absolute top-3 right-3 z-10">
          <FlashBadge pct={item.flashDiscountPct} />
        </div>
      )}

      <div className="px-3.5 pt-3 pb-3.5 flex flex-col gap-3">
        <div className="min-w-0">
          <p className="font-serif font-semibold text-[15px] leading-tight">
            {item.name}
          </p>
          <p className="text-[10px] text-muted-foreground mt-1 leading-snug line-clamp-2">
            {item.description}
          </p>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-baseline gap-1.5">
            {isDiscounted && (
              <span className="text-[10px] text-muted-foreground/50 line-through">
                {item.baseCreditsCost}
              </span>
            )}
            <div className="flex items-center gap-1">
              {item.starsCost ? <><Star className="w-3 h-3 fill-current" style={{ color: "#f7c86b" }} /><span className="font-bold text-sm" style={{ color: "#f7c86b" }}>{item.starsCost} Stars</span></> : <><Coins className="w-3 h-3" style={{ color: isDiscounted ? "#fbbf24" : categoryAccent }} /><span className="font-bold text-sm" style={{ color: isDiscounted ? "#fcd34d" : categoryAccent }}>{item.creditsCost} credits</span></>}
            </div>
          </div>
          <span
            className="text-[9px] font-bold uppercase tracking-wide px-1.5 py-0.5 rounded-full"
            style={{
              background: `${categoryAccent}18`,
              border: `1px solid ${categoryAccent}44`,
              color: categoryAccent,
            }}
          >
            +{item.affinityGain} bond
          </span>
        </div>
      </div>
    </motion.div>
  );
}

// ── Purchase Modal ────────────────────────────────────────────────────────────
function PurchaseModal({
  item,
  credits,
  onConfirm,
  onClose,
  isPending,
}: {
  item: ShopItem;
  credits: number;
  onConfirm: () => void;
  onClose: () => void;
  isPending: boolean;
}) {
  const { t } = useTranslation();
  const isDiscounted =
    item.flashSaleActive && item.creditsCost < item.baseCreditsCost;
  const balanceAfter = credits - item.creditsCost;
  const canAfford = Boolean(item.starsCost) || balanceAfter >= 0;

  return createPortal((
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="shop-purchase-overlay fixed inset-0 z-[60] flex items-end justify-center"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <motion.div
        initial={{ y: "100%", scale: 0.97 }}
        animate={{ y: 0, scale: 1 }}
        exit={{ y: "100%", scale: 0.97 }}
        transition={{ type: "spring", stiffness: 320, damping: 32 }}
        className="shop-purchase-sheet w-full max-w-md rounded-t-3xl overflow-hidden"
      >
        <div
          className="shop-purchase-handle w-10 h-1 rounded-full mx-auto mt-3 mb-5"
        />

        <div className="px-5 pb-8">
          <div className="flex items-center gap-4 mb-6">
            <div
              className="w-16 h-16 rounded-2xl flex items-center justify-center flex-shrink-0"
              style={{
                background: `linear-gradient(${item.gradient})`,
                opacity: 0.9,
              }}
            >
              <ItemArt
                itemId={item.id}
                emoji={item.emoji}
                gradient={item.gradient}
                compact
              />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-serif font-bold text-lg leading-tight">
                {item.name}
              </h3>
              <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
                {item.description}
              </p>
              {isDiscounted && item.flashDiscountPct && (
                <div className="mt-1.5">
                  <FlashBadge pct={item.flashDiscountPct} />
                </div>
              )}
            </div>
          </div>

          <div
            className="shop-purchase-summary rounded-2xl p-4 mb-5 space-y-2.5"
          >
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">
                {t("shop.confirm_title")}
              </span>
              <div className="flex items-baseline gap-1.5">
                {item.starsCost ? <span className="font-bold flex items-center gap-1" style={{ color: "#f7c86b" }}><Star className="w-3.5 h-3.5 fill-current" />{item.starsCost} Telegram Stars</span> : <>{isDiscounted && <span className="text-xs text-muted-foreground/50 line-through">{item.baseCreditsCost} cr</span>}<span className="font-bold" style={{ color: isDiscounted ? "#fcd34d" : "hsl(348 76% 65%)" }}>{item.creditsCost} cr</span></>}
              </div>
            </div>
            {!item.starsCost && <div className="flex justify-between text-sm"><span className="text-muted-foreground">{t("shop.balance_after")}</span><span className={"font-bold " + (canAfford ? "" : "text-red-400")}>{balanceAfter} cr</span></div>}
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Bond gain</span>
              <span className="font-bold" style={{ color: "hsl(348 76% 65%)" }}>
                +{item.affinityGain}
              </span>
            </div>
          </div>

          {!canAfford && !item.starsCost && <p className="text-xs text-red-400 text-center mb-4">{t("shop.not_enough")}</p>}

          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="shop-purchase-cancel flex-1 h-12 rounded-2xl font-semibold text-sm transition-colors"
            >
              {t("shop.cancel")}
            </button>
            <button
              disabled={!canAfford || isPending}
              onClick={onConfirm}
              className="shop-purchase-confirm flex-1 h-12 rounded-2xl font-semibold text-sm text-white disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {isPending ? (
                <span className="w-4 h-4 border border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  {item.starsCost ? <><Star className="w-4 h-4 fill-current" /> Pay with Stars</> : <><Coins className="w-4 h-4" />{t("shop.confirm_buy")}</>}
                </>
              )}
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  ), document.body);
}

// ── Main page ─────────────────────────────────────────────────────────────────
export default function ShopPage() {
  const { t } = useTranslation();
  const { haptic } = useTelegram();
  const [, navigate] = useLocation();
  const qc = useQueryClient();
  const { toast } = useToast();

  const [tab, setTab] = useState<Tab>("all");
  const [selected, setSelected] = useState<ShopItem | null>(null);
  const [checkoutId, setCheckoutId] = useState<string | undefined>();
  const [credits, setCredits] = useState(0);
  const [starsPending, setStarsPending] = useState(false);
  const tabsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch(`${import.meta.env.BASE_URL}api/users/me`)
      .then((r) => r.json())
      .then((u) => setCredits(u.credits ?? 0))
      .catch(() => {});
  }, []);

  const { data: items = [], isLoading } = useQuery<ShopItem[]>({
    queryKey: ["shop-items"],
    queryFn: () =>
      fetch(`${import.meta.env.BASE_URL}api/shop/items`).then((r) => r.json()),
    staleTime: 60_000,
  });

  const intentMutation = useMutation({
    mutationFn: async (itemId: string) => {
      const r = await fetch(
        `${import.meta.env.BASE_URL}api/shop/checkout-intent`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ itemId }),
        },
      );
      return r.ok ? (r.json() as Promise<{ checkoutId: string }>) : null;
    },
    onSuccess: (data) => {
      if (data?.checkoutId) setCheckoutId(data.checkoutId);
    },
  });

  const purchaseMutation = useMutation({
    mutationFn: async (itemId: string) => {
      const r = await fetch(`${import.meta.env.BASE_URL}api/shop/purchase`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ itemId, checkoutId }),
      });
      if (!r.ok) throw new Error((await r.json()).error ?? "Purchase failed");
      return r.json() as Promise<PurchaseResult>;
    },
    onSuccess: (data) => {
      haptic("heavy");
      setCredits(data.newCreditBalance);
      qc.invalidateQueries({ queryKey: getGetMeQueryKey() });
      qc.invalidateQueries({ queryKey: ["inventory"] });
      qc.invalidateQueries({ queryKey: ["shop-items"] });
      toast({
        title: `${data.item.emoji} ${data.item.name} added to inventory!`,
        description: data.flashSaleApplied
          ? `Flash sale — saved ${data.item.baseCreditsCost - data.item.creditsCost} cr 🔥`
          : `+${data.item.affinityGain} bond`,
      });
      setSelected(null);
      setCheckoutId(undefined);
    },
    onError: (err: Error) => {
      haptic("light");
      toast({
        variant: "destructive",
        title: t("shop.purchase_failed"),
        description: err.message,
      });
    },
  });

  const handleStarsPurchase = async (item: ShopItem) => {
    if (!item.starsCost || starsPending) return;
    setStarsPending(true);
    try {
      const response = await fetch(import.meta.env.BASE_URL + "api/shop/stars-invoice", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ itemId: item.id }) });
      if (!response.ok) throw new Error((await response.json()).error ?? "Could not create invoice");
      const invoice = await response.json() as { invoiceLink: string; stars: number };
      const telegram = (window as any).Telegram?.WebApp;
      if (telegram?.openInvoice) {
        telegram.openInvoice(invoice.invoiceLink, (status: string) => {
          if (status === "paid") {
            haptic("heavy");
            toast({ title: item.emoji + " " + item.name + " purchased!", description: "Paid " + item.starsCost + " Telegram Stars. Your item is in inventory." });
            setSelected(null);
            qc.invalidateQueries({ queryKey: ["inventory"] });
            qc.invalidateQueries({ queryKey: ["shop-items"] });
          } else if (status === "failed") toast({ variant: "destructive", title: "Payment failed", description: "Please try again." });
          else if (status === "cancelled") toast({ title: "Payment cancelled" });
        });
      } else {
        window.open(invoice.invoiceLink, "_blank", "noopener,noreferrer");
        toast({ title: "Invoice opened", description: "Complete the Telegram Stars payment to receive your item." });
      }
    } catch (error) {
      toast({ variant: "destructive", title: "Could not start payment", description: error instanceof Error ? error.message : "Please try again." });
    } finally { setStarsPending(false); }
  };

  const handlePick = (item: ShopItem) => {
    haptic("medium");
    setSelected(item);
    if (!item.starsCost) intentMutation.mutate(item.id);
  };

  const filtered =
    tab === "all" ? items : items.filter((i) => i.category === tab);
  const flashActive = items.some((i) => i.flashSaleActive);

  return (
    <AppLayout>
      <div className="shop-page min-h-[100dvh] flex flex-col">
        {/* Header */}
        <header
          className="sticky top-0 z-40 px-4 pt-3 pb-0 border-b glass-header"
          style={{ borderBottomColor: "rgba(225,29,72,0.15)" }}
        >
          <div className="flex items-center justify-between pb-3">
            <div>
              <h1 className="font-serif font-bold text-lg">
                {t("shop.title")}
              </h1>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  haptic("light");
                  navigate("/inventory");
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold"
                style={{
                  background: "rgba(255,255,255,0.05)",
                  border: "1px solid rgba(255,255,255,0.09)",
                }}
              >
                <Package className="w-3 h-3 text-muted-foreground" />
                <span className="text-muted-foreground">
                  {t("shop.my_items")}
                </span>
              </button>
              <div
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl"
                style={{
                  background: "rgba(225,29,72,0.10)",
                  border: "1px solid rgba(225,29,72,0.22)",
                }}
              >
                <Coins
                  className="w-3.5 h-3.5"
                  style={{ color: "hsl(348 76% 65%)" }}
                />
                <span
                  className="text-xs font-bold"
                  style={{ color: "hsl(348 76% 65%)" }}
                >
                  {credits}
                </span>
              </div>
            </div>
          </div>

          {/* Flash sale banner */}
          <AnimatePresence>
            {flashActive && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden"
              >
                <div
                  className="mb-3 flex items-center gap-2 px-3 py-2 rounded-xl"
                  style={{
                    background: "rgba(245,158,11,0.10)",
                    border: "1px solid rgba(245,158,11,0.25)",
                  }}
                >
                  <Flame
                    className="w-3.5 h-3.5 flex-shrink-0"
                    style={{ color: "#fbbf24" }}
                  />
                  <p
                    className="text-xs font-semibold"
                    style={{ color: "#fcd34d" }}
                  >
                    {t("shop.flash_active")}
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Category tabs */}
          <div
            ref={tabsRef}
            className="flex gap-2 pb-3 overflow-x-auto scrollbar-none"
          >
            {TABS.map(({ id, label, icon: Icon }) => {
              const active = tab === id;
              const accent = TAB_ACCENTS[id];
              return (
                <motion.button
                  key={id}
                  onClick={() => {
                    haptic("light");
                    setTab(id);
                  }}
                  whileTap={{ scale: 0.93 }}
                  className="flex-shrink-0 flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold"
                  style={{
                    background: active
                      ? `${accent}20`
                      : "rgba(255,255,255,0.035)",
                    border: active
                      ? `1px solid ${accent}66`
                      : "1px solid rgba(255,255,255,0.075)",
                    color: active ? accent : "hsl(var(--muted-foreground))",
                  }}
                >
                  <Icon className="w-3.5 h-3.5" strokeWidth={1.8} />
                  {label}
                </motion.button>
              );
            })}
          </div>
        </header>

        {/* Grid */}
        <div className="flex-1 px-4 pt-4 pb-28">
          <div
            className="relative isolate overflow-hidden rounded-[26px] mb-5 min-h-[122px] p-4 flex flex-col justify-between border border-white/15"
            style={{
              background:
                "linear-gradient(118deg, #263d5c 0%, #63415f 52%, #b75c6d 100%)",
              boxShadow: "0 18px 38px rgba(0,0,0,.18)",
            }}
          >
            <div className="relative z-10 flex items-center gap-2 text-white/80">
              <Sparkles className="h-3.5 w-3.5" />
            </div>
            <div className="relative z-10">
              <h2 className="font-serif text-[24px] leading-none text-white">
                Little things. Lasting chemistry.
              </h2>
              <p className="mt-2 text-[11px] text-white/75">
                Small gestures. Big feelings.
              </p>
            </div>
          </div>
          {isLoading ? (
            <div className="grid grid-cols-2 gap-3">
              {Array(8)
                .fill(0)
                .map((_, i) => (
                  <div
                    key={i}
                    className="h-44 rounded-2xl animate-pulse"
                    style={{ background: "rgba(255,255,255,0.04)" }}
                  />
                ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-3 py-16 text-muted-foreground">
              <ShoppingBag
                className="h-8 w-8 text-muted-foreground/50"
                aria-hidden="true"
              />
              <p className="text-sm">{t("shop.empty_category")}</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              {filtered.map((item, i) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.04 }}
                >
                  <ItemCard item={item} onClick={() => handlePick(item)} />
                </motion.div>
              ))}
            </div>
          )}
        </div>

        {/* Ambient */}
        <div className="fixed inset-0 pointer-events-none -z-10" aria-hidden>
          <div
            className="absolute top-24 left-1/2 -translate-x-1/2 w-96 h-72 opacity-[0.04] rounded-full"
            style={{
              background:
                "radial-gradient(circle, hsl(348 76% 49%) 0%, transparent 70%)",
              filter: "blur(80px)",
            }}
          />
        </div>

        {/* Modal */}
        <AnimatePresence>
          {selected && (
            <PurchaseModal
              item={selected}
              credits={credits}
              onConfirm={() => selected.starsCost ? handleStarsPurchase(selected) : purchaseMutation.mutate(selected.id)}
              onClose={() => {
                setSelected(null);
                setCheckoutId(undefined);
              }}
              isPending={purchaseMutation.isPending || starsPending}
            />
          )}
        </AnimatePresence>
      </div>
    </AppLayout>
  );
}
