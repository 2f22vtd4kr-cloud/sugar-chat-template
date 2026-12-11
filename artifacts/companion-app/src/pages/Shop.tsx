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
  Crown,
  Smile,
  ShoppingBag,
  Star,
} from "lucide-react";
import { AppLayout } from "@/components/layout/AppLayout";
import { shopArtworkUrl } from "@/lib/artwork";

function telegramAuthHeaders(): Record<string, string> {
  return { "x-telegram-init-data": (window as any).Telegram?.WebApp?.initData ?? "dev" };
}

// ── Types ─────────────────────────────────────────────────────────────────────
interface ShopItem {
  id: string;
  name: string;
  description: string;
  creditsCost: number;
  baseCreditsCost: number;
  starsCost?: number;
  category: "romantic" | "spicy" | "kinky" | "luxury" | "playful";
  affinityGain: number;
  flashSaleActive?: boolean;
  flashDiscountPct?: number;
}

interface CreditPack { id: string; label: string; credits: number; stars: number; description: string }
interface Wallet { credits: number; dailyCredits: number; purchasedCredits: number; dailyAllowance: number; imageGenerationCost: number; nextResetAt: string }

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
  compact = false,
}: {
  itemId: string;
  compact?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  const artwork = shopArtworkUrl(itemId);
  const showPhoto = Boolean(artwork) && !failed;
  return (
    <div
      className={`shop-art-surface relative isolate overflow-hidden ${compact ? "h-16 w-16 rounded-2xl" : "h-36 w-full rounded-t-[22px]"}`}
      style={{ backgroundColor: "#242426" }}
    >
      {showPhoto ? (
        <img
          src={artwork!}
          alt={itemId.replace(/_/g, " ")}
          loading="lazy"
          onError={() => setFailed(true)}
          className="shop-art-image absolute inset-0 h-full w-full object-cover"
        />
      ) : (
        <span className="absolute inset-0 grid place-items-center text-neutral-500" aria-hidden="true"><Package size={compact ? 22 : 30} strokeWidth={1.5} /></span>
      )}
    </div>
  );
}

// ── Flash badge ───────────────────────────────────────────────────────────────
function FlashBadge({ pct }: { pct: number }) {
  return <span className="shop-flash-label">{Math.round(pct * 100)}% less</span>;
}

const TABS = [
  { id: "all", label: "Boutique", icon: LayoutGrid },
  { id: "kinky", label: "Wellness", icon: Package },
  { id: "spicy", label: "Lingerie", icon: ShoppingBag },
  { id: "credits", label: "Credits", icon: Coins },
  { id: "premium", label: "Premium", icon: Crown },
] as const;
type Tab = (typeof TABS)[number]["id"];
const TAB_ACCENTS: Record<Tab, string> = { all: "#a4a4a8", spicy: "#a4a4a8", kinky: "#a4a4a8", credits: "#c9c9cd", premium: "#d4b69a" };

// ── Item card ─────────────────────────────────────────────────────────────────
function ItemCard({ item, onClick }: { item: ShopItem; onClick: () => void }) {
  const isDiscounted =
    item.flashSaleActive && item.creditsCost < item.baseCreditsCost;

  return (
    <motion.button
      type="button"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      whileTap={{ opacity: 0.98 }}
      onClick={onClick}
      className="shop-item-card group relative w-full overflow-hidden rounded-xl text-left"
      style={{ background: "#242426", border: "0" }}
    >
      <ItemArt itemId={item.id} />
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

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-bold" style={{ background: "rgba(201,201,205,.10)", color: "#d4d4d8" }}>
              <Coins className="h-3 w-3" /> {item.creditsCost} credits
            </span>
            {item.starsCost != null && <span className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-bold" style={{ background: "rgba(216,180,157,.12)", color: "#e3c3ad" }}>
              <Star className="h-3 w-3 fill-current" /> {item.starsCost} Stars
            </span>}
          </div>
          <span className="shop-bond-copy">+{item.affinityGain} bond</span>
        </div>
      </div>
    </motion.button>
  );
}

// ── Purchase Modal ────────────────────────────────────────────────────────────
function PurchaseModal({
  item,
  credits,
  onConfirmCredits,
  onConfirmStars,
  onClose,
  onTopUp,
  isPending,
  starsPending,
  checkoutLoading,
}: {
  item: ShopItem;
  credits: number;
  onConfirmCredits: () => void;
  onConfirmStars: () => void;
  onClose: () => void;
  onTopUp: () => void;
  isPending: boolean;
  starsPending: boolean;
  checkoutLoading: boolean;
}) {
  const { t } = useTranslation();
  const isDiscounted =
    item.flashSaleActive && item.creditsCost < item.baseCreditsCost;
  const balanceAfter = credits - item.creditsCost;
  const canAfford = balanceAfter >= 0;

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
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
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
                background: "#242426",
                opacity: 0.9,
              }}
            >
              <ItemArt
                itemId={item.id}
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
              <span className="text-muted-foreground">{t("shop.confirm_title")}</span>
              <span className="font-bold" style={{ color: "#c9c9cd" }}>{item.creditsCost} Sugar Credits</span>
            </div>
            {item.starsCost != null && <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Pay directly</span>
              <span className="font-bold" style={{ color: "#e3c3ad" }}>{item.starsCost} Telegram Stars</span>
            </div>}
            <div className="flex justify-between text-sm"><span className="text-muted-foreground">{t("shop.balance_after")}</span><span className={"font-bold " + (canAfford ? "" : "text-red-400")}>{balanceAfter} cr</span></div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Bond gain</span>
              <span className="font-bold" style={{ color: "#c9c9cd" }}>
                +{item.affinityGain}
              </span>
            </div>
          </div>

          {!canAfford && <p className="text-xs text-red-400 text-center mb-3">{t("shop.not_enough")} You can still buy this item directly with Stars.</p>}

          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={onClose}
              className="shop-purchase-cancel col-span-2 h-10 rounded-xl font-semibold text-xs transition-colors"
            >
              {t("shop.cancel")}
            </button>
            <button
              disabled={!canAfford || isPending || checkoutLoading}
              onClick={onConfirmCredits}
              className="shop-purchase-confirm h-12 rounded-2xl font-semibold text-xs text-white disabled:opacity-40 flex items-center justify-center gap-2"
            >
              {isPending ? <span className="w-2 h-2 rounded-full bg-[#a4a4a8]" /> : <><Coins className="w-4 h-4" />{checkoutLoading ? "Preparing…" : item.creditsCost + " Credits"}</>}
            </button>
            <button
              disabled={item.starsCost == null || starsPending || isPending}
              onClick={onConfirmStars}
              className="h-12 rounded-2xl font-semibold text-xs disabled:opacity-40 flex items-center justify-center gap-2"
              style={{ background: "#d8b49d", color: "#211419" }}
            >
              <Star className="h-4 w-4 fill-current" /> {starsPending ? "Preparing…" : (item.starsCost ?? "—") + " Stars"}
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

  const [tab, setTab] = useState<Tab>(() => {
    const requested = new URLSearchParams(window.location.search).get("tab");
    return requested === "credits" || requested === "premium" ? requested : "all";
  });
  const [selected, setSelected] = useState<ShopItem | null>(null);
  const [checkoutId, setCheckoutId] = useState<string | undefined>();
  const [credits, setCredits] = useState(0);
  const [starsPending, setStarsPending] = useState(false);
  const tabsRef = useRef<HTMLDivElement>(null);

  const { data: wallet, refetch: refetchWallet } = useQuery<Wallet>({
    queryKey: ["wallet"],
    queryFn: async () => {
      const response = await fetch(`${import.meta.env.BASE_URL}api/users/me/wallet`, { headers: telegramAuthHeaders() });
      if (!response.ok) throw new Error("Could not load your Sugar Credit balance");
      return response.json();
    },
  });

  useEffect(() => {
    if (wallet) setCredits(wallet.credits);
  }, [wallet?.credits]);

  const { data: creditPacks = [] } = useQuery<CreditPack[]>({
    queryKey: ["credit-packs"],
    queryFn: async () => {
      const response = await fetch(`${import.meta.env.BASE_URL}api/credits/stars-packages`, { headers: telegramAuthHeaders() });
      if (!response.ok) throw new Error("Could not load credit packs");
      return response.json();
    },
  });

  const { data: items = [], isLoading } = useQuery<ShopItem[]>({
    queryKey: ["shop-items"],
    queryFn: () =>
      fetch(`${import.meta.env.BASE_URL}api/shop/items`, { headers: telegramAuthHeaders() }).then((r) => r.json()),
    staleTime: 60_000,
  });

  useEffect(() => {
    const suggestedItemId = new URLSearchParams(window.location.search).get("item");
    if (!suggestedItemId || selected || !items.length) return;
    const suggestedItem = items.find((item) => item.id === suggestedItemId);
    if (suggestedItem) setSelected(suggestedItem);
  }, [items, selected]);

  const intentMutation = useMutation({
    mutationFn: async (itemId: string) => {
      const r = await fetch(
        `${import.meta.env.BASE_URL}api/shop/checkout-intent`,
        {
          method: "POST",
          headers: { ...telegramAuthHeaders(), "Content-Type": "application/json" },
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
        headers: { ...telegramAuthHeaders(), "Content-Type": "application/json" },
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
        title: `${data.item.name} added to inventory`,
        description: data.flashSaleApplied
          ? `Saved ${data.item.baseCreditsCost - data.item.creditsCost} credits`
          : `+${data.item.affinityGain} connection`,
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

  const handleStarsItemPurchase = async (item: ShopItem) => {
    if (starsPending || item.starsCost == null) return;
    setStarsPending(true);
    try {
      const telegram = (window as any).Telegram?.WebApp;
      const response = await fetch(`${import.meta.env.BASE_URL}api/shop/stars-invoice`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-telegram-init-data": telegram?.initData ?? "dev" },
        body: JSON.stringify({ itemId: item.id }),
      });
      if (!response.ok) throw new Error((await response.json()).error ?? "Could not create Stars invoice");
      const { invoiceLink } = await response.json() as { invoiceLink: string };
      const onPaid = async () => {
        haptic("heavy");
        toast({ title: item.name + " purchased", description: "Your item is being added to inventory." });
        setSelected(null);
        await Promise.all([
          qc.invalidateQueries({ queryKey: ["inventory"] }),
          qc.invalidateQueries({ queryKey: ["shop-items"] }),
          qc.invalidateQueries({ queryKey: ["wallet"] }),
        ]);
      };
      if (telegram?.openInvoice) {
        telegram.openInvoice(invoiceLink, async (status: string) => {
          if (status === "paid") await onPaid();
          else if (status === "failed") toast({ variant: "destructive", title: "Payment failed", description: "No Stars were charged. Please try again." });
          else if (status === "cancelled") toast({ title: "Payment cancelled" });
        });
      } else {
        window.open(invoiceLink, "_blank", "noopener,noreferrer");
      }
    } catch (error) {
      toast({ variant: "destructive", title: "Could not start Stars payment", description: error instanceof Error ? error.message : "Please try again." });
    } finally {
      setStarsPending(false);
    }
  };

  const handleCreditPackPurchase = async (packageId: string) => {
    if (starsPending) return;
    setStarsPending(true);
    try {
      const telegram = (window as any).Telegram?.WebApp;
      const response = await fetch(`${import.meta.env.BASE_URL}api/credits/stars-invoice`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-telegram-init-data": telegram?.initData ?? "dev",
        },
        body: JSON.stringify({ packageId }),
      });
      if (!response.ok) throw new Error((await response.json()).error ?? "Could not create invoice");
      const { invoiceLink } = await response.json() as { invoiceLink: string };
      if (telegram?.openInvoice) {
        telegram.openInvoice(invoiceLink, async (status: string) => {
          if (status === "paid") {
            haptic("heavy");
            toast({ title: "Sugar Credits added", description: "Your new balance is ready." });
            await Promise.all([
              refetchWallet(),
              qc.invalidateQueries({ queryKey: getGetMeQueryKey() }),
              qc.invalidateQueries({ queryKey: ["wallet"] }),
            ]);
          } else if (status === "failed") {
            toast({ variant: "destructive", title: "Payment failed", description: "No credits were charged. Please try again." });
          } else if (status === "cancelled") {
            toast({ title: "Payment cancelled" });
          }
        });
      } else {
        window.open(invoiceLink, "_blank", "noopener,noreferrer");
      }
    } catch (error) {
      toast({ variant: "destructive", title: "Could not start payment", description: error instanceof Error ? error.message : "Please try again." });
    } finally {
      setStarsPending(false);
    }
  };

  const handlePick = (item: ShopItem) => {
    if (intentMutation.isPending) return;
    haptic("medium");
    setCheckoutId(undefined);
    setSelected(item);
    intentMutation.mutate(item.id);
  };

  const filtered =
    tab === "all" ? items : items.filter((i) => i.category === tab);
  const flashActive = items.some((i) => i.flashSaleActive);

  return (
    <AppLayout>
      <div className="shop-page min-h-[100dvh] flex flex-col">
        {/* Header */}
        <header
          className="sticky top-0 z-40 px-4 pt-3 pb-0 border-b"
          style={{ borderBottomColor: "#333336", background: "#000" }}
        >
          <div className="flex items-center justify-end pb-3">
            <div className="flex items-center justify-end gap-2">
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
                  background: "#242426",
                  border: "0",
                }}
              >
                <Coins
                  className="w-3.5 h-3.5"
                  style={{ color: "#c9c9cd" }}
                />
                <span
                  className="text-xs font-bold"
                  style={{ color: "#c9c9cd" }}
                >
                  {wallet?.credits ?? credits}
                </span>
                <span className="text-[9px] text-muted-foreground">· {wallet?.dailyCredits ?? 0} daily</span>
              </div>
            </div>
          </div>

          {/* Flash sale banner */}
          <AnimatePresence>
            {flashActive && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="overflow-hidden"
              >
                <div
                  className="mb-3 flex items-center gap-2 px-3 py-2 rounded-xl"
                  style={{
                    background: "#242426",
                    border: "0",
                  }}
                >
                  <Flame
                    className="w-3.5 h-3.5 flex-shrink-0"
                    style={{ color: "#a4a4a8" }}
                  />
                  <p
                    className="text-xs font-semibold"
                    style={{ color: "#c9c9cd" }}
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
                  whileTap={{ scale: 0.98 }}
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

        {/* Grid / Credits / Premium */}
        <div className="flex-1 px-4 pt-4 pb-28">
          {tab === "credits" ? (
            <section className="space-y-4">
              <div className="space-y-1">
                <h2 className="font-serif text-xl">Sugar Credit Pouches</h2>
                <p className="text-xs leading-relaxed text-muted-foreground">One balance for messages, image creation and boutique gifts. Choose a pouch and pay securely with Telegram Stars.</p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {creditPacks.map((pack) => {
                  const art = pack.id === "starter" ? "50" : pack.id === "popular" ? "200" : "500";
                  const isPopular = pack.id === "popular";
                  return (
                    <motion.div key={pack.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                      className="overflow-hidden rounded-2xl border"
                      style={{ background: "#242426", borderColor: isPopular ? "rgba(218,184,160,.45)" : "#38383b" }}>
                      <div className="relative flex items-center justify-center px-3 pt-3">
                        {isPopular && <span className="absolute top-2 right-2 rounded-full px-2 py-1 text-[9px] uppercase tracking-wider" style={{ background: "#d8b49d", color: "#211419" }}>Popular</span>}
                        <img src={`/shop/credits-pouch-${art}.svg`} alt={`${pack.credits} Sugar Credits pouch`} className="h-36 w-full object-contain" />
                      </div>
                      <div className="px-3 pb-3 space-y-2">
                        <div>
                          <p className="font-serif text-base font-semibold">{pack.label}</p>
                          <p className="text-[11px] text-muted-foreground">{pack.credits} Sugar Credits</p>
                        </div>
                        <p className="text-[10px] leading-relaxed text-muted-foreground min-h-8">{pack.description}</p>
                        <button onClick={() => handleCreditPackPurchase(pack.id)} disabled={starsPending}
                          className="flex h-10 w-full items-center justify-center gap-2 rounded-xl text-xs font-semibold disabled:opacity-50"
                          style={{ background: "#e4e4e6", color: "#111" }}>
                          <Star className="h-3.5 w-3.5 fill-current" /> {pack.stars} Stars
                        </button>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
              <p className="text-center text-[10px] leading-relaxed text-muted-foreground/60">Purchased credits do not expire. Daily free credits refresh separately at midnight Kyiv time.</p>
            </section>
          ) : tab === "premium" ? (
            <section className="space-y-4">
              <div className="rounded-2xl border p-5 space-y-3" style={{ background: "#242426", borderColor: "#494044" }}>
                <div className="flex items-center gap-2"><Crown className="h-5 w-5" style={{ color: "#d8b49d" }} /><span className="text-[10px] uppercase tracking-[.2em] text-muted-foreground">Sugar Premium</span></div>
                <h2 className="font-serif text-2xl">A little more room to stay close.</h2>
                <p className="text-sm leading-relaxed text-muted-foreground">Get 10 daily credits instead of 5, pay 6 credits per image instead of 8, receive a bonus credit grant and and get a bonus credit grant.</p>
                <ul className="space-y-2 text-xs text-foreground/80">
                  <li>• 10 free daily credits, refreshed at midnight Kyiv time</li>
                  <li>• 6-credit image generation price</li>
                  <li>• Bonus credits when Premium activates</li>
                </ul>
                <button onClick={() => navigate("/plans")} className="h-11 w-full rounded-xl text-sm font-semibold" style={{ background: "#e4e4e6", color: "#111" }}>Explore Premium plans</button>
              </div>
              <p className="text-[10px] leading-relaxed text-muted-foreground/60">Premium is separate from your Sugar Credit balance. Messages and images still show their credit price before use. Plans are one-time Telegram Stars purchases and do not auto-renew.</p>
            </section>
          ) : isLoading ? (
            <div className="grid grid-cols-2 gap-3">{Array(8).fill(0).map((_, i) => <div key={i} className="h-44 rounded-2xl" style={{ background: "rgba(255,255,255,0.04)" }} />)}</div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-3 py-16 text-muted-foreground">
              <ShoppingBag className="h-8 w-8 text-muted-foreground/50" aria-hidden="true" />
              <p className="text-sm">{t("shop.empty_category")}</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              {filtered.map((item, i) => (
                <motion.div key={item.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.04 }}>
                  <ItemCard item={item} onClick={() => handlePick(item)} />
                </motion.div>
              ))}
            </div>
          )}
        </div>

        {/* Modal */}
        <AnimatePresence>
          {selected && (
            <PurchaseModal
              item={selected}
              credits={credits}
              onConfirmCredits={() => purchaseMutation.mutate(selected.id)}
              onConfirmStars={() => handleStarsItemPurchase(selected)}
              onClose={() => {}
                setSelected(null);
                setCheckoutId(undefined);
              }}
              onTopUp={() => { setSelected(null); setTab("credits"); }}
              isPending={purchaseMutation.isPending}
              starsPending={starsPending}
              checkoutLoading={intentMutation.isPending}
            />
          )}
        </AnimatePresence>
      </div>
    </AppLayout>
  );
}
