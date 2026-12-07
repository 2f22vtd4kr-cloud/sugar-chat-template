import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { useTelegram } from "@/context/TelegramContext";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import { ArrowLeft, Package, Gift, CheckCircle2, Inbox } from "lucide-react";
import { AppLayout } from "@/components/layout/AppLayout";
import { shopArtworkUrl, companionPortraitUrl } from "@/lib/artwork";

interface InventoryItem {
  id: string;
  userId: string;
  itemId: string;
  itemName: string;
  creditsCost: number;
  isGifted: boolean;
  giftedToCompanionId: string | null;
  giftedAt: string | null;
  createdAt: string;
}

interface Conversation {
  companionId: string;
  companion: { id: string; name: string; avatarUrl: string };
}

function ItemVisual({ itemId, compact = false }: { itemId: string; compact?: boolean }) {
  const artwork = shopArtworkUrl(itemId);
  return (
    <div className={"relative isolate overflow-hidden " + (compact ? "w-12 h-12 rounded-xl" : "w-full h-32 rounded-t-[22px]")}
      style={{ background: "#1c1c1e" }}>
      {artwork ? (
        <img src={artwork} alt="" loading="lazy" className="absolute inset-0 w-full h-full object-cover" />
      ) : (
        <span className="absolute inset-0 grid place-items-center text-muted-foreground" aria-hidden="true"><Package className={compact ? "w-6 h-6" : "w-10 h-10"} strokeWidth={1.5} /></span>
      )}
      {!compact && <div className="absolute inset-0 bg-gradient-to-t from-black/25 to-transparent pointer-events-none" />}
    </div>
  );
}

export default function InventoryPage() {
  const { t } = useTranslation();
  const { haptic } = useTelegram();
  const [, navigate] = useLocation();
  const qc = useQueryClient();
  const { toast } = useToast();

  const [giftingItem, setGiftingItem] = useState<InventoryItem | null>(null);
  const [selectedCompanion, setSelectedCompanion] = useState<string | null>(null);

  const { data: items = [], isLoading } = useQuery<InventoryItem[]>({
    queryKey: ["inventory"],
    queryFn: () => fetch(`${import.meta.env.BASE_URL}api/shop/inventory`).then((r) => r.json()),
    staleTime: 30_000,
  });

  const { data: conversations = [] } = useQuery<Conversation[]>({
    queryKey: ["conversations-list"],
    queryFn: () => fetch(`${import.meta.env.BASE_URL}api/conversations`).then((r) => r.json()),
    staleTime: 60_000,
    enabled: giftingItem !== null,
  });

  const giftMutation = useMutation({
    mutationFn: async ({ inventoryId, companionId }: { inventoryId: string; companionId: string }) => {
      const res = await fetch(`${import.meta.env.BASE_URL}api/shop/gift-item`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ inventoryId, companionId }),
      });
      if (!res.ok) throw new Error((await res.json()).error ?? "Gift failed");
      return res.json();
    },
    onSuccess: (data) => {
      haptic("heavy");
      toast({ title: `${data.itemName} sent`, description: `+${data.affinityGain} bond with companion` });
      qc.invalidateQueries({ queryKey: ["inventory"] });
      setGiftingItem(null);
      setSelectedCompanion(null);
    },
    onError: (err: Error) => {
      haptic("light");
      toast({ variant: "destructive", title: "Gift failed", description: err.message });
    },
  });

  const ownedItems  = items.filter((i) => !i.isGifted);
  const giftedItems = items.filter((i) => i.isGifted);

  return (
    <AppLayout>
      <div className="page-inventory min-h-[100dvh] flex flex-col">
        {/* Header */}
        <header
          className="sticky top-0 z-40 flex items-center gap-3 px-4 py-3 border-b glass-header"
          style={{ borderBottomColor: "rgba(225,29,72,0.15)" }}
        >
          <button
            onClick={() => { haptic("light"); navigate("/shop"); }}
            className="w-8 h-8 rounded-xl flex items-center justify-center hover:bg-white/10 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h1 className="font-serif font-bold text-base">{t("inventory.title")}</h1>
            
          </div>
          <div className="ml-auto flex items-center gap-1 px-2.5 py-1 rounded-xl"
            style={{ background: "#242426", border: "1px solid rgba(255,255,255,0.08)" }}>
            <Package className="w-3 h-3 text-muted-foreground" />
            <span className="text-xs font-medium text-muted-foreground">{ownedItems.length}</span>
          </div>
        </header>

        <div className="flex-1 px-4 py-4 space-y-6 pb-24">

          {isLoading ? (
            <div className="grid grid-cols-2 gap-3">
              {Array(6).fill(0).map((_, i) => (
                <div key={i} className="h-32 rounded-2xl animate-pulse" style={{ background: "rgba(255,255,255,0.04)" }} />
              ))}
            </div>
          ) : ownedItems.length === 0 && giftedItems.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col items-center justify-center gap-4 py-20"
            >
              <div className="w-16 h-16 rounded-2xl flex items-center justify-center"
                style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)" }}>
                <Inbox className="w-8 h-8 text-muted-foreground/40" />
              </div>
              <div className="text-center">
                <p className="font-semibold text-muted-foreground">{t("inventory.empty_title")}</p>
                <p className="text-sm text-muted-foreground/60 mt-1">{t("inventory.empty_desc")}</p>
              </div>
              <button
                onClick={() => navigate("/shop")}
                className="px-6 py-2.5 rounded-2xl text-sm font-medium text-[#ededed]"
                style={{ background: "#29292c", boxShadow: "none" }}
              >
                {t("inventory.go_shop")}
              </button>
            </motion.div>
          ) : (
            <>
              {/* Owned items */}
              {ownedItems.length > 0 && (
                <section>
                  <h2 className="text-xs font-medium text-muted-foreground mb-3">
                    {t("inventory.owned")} ({ownedItems.length})
                  </h2>
                  <div className="grid grid-cols-2 gap-3">
                    {ownedItems.map((item, i) => (
                      <motion.div
                        key={item.id}
                        initial={{ opacity: 0, y: 12, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        transition={{ delay: i * 0.05, duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
                        className="relative rounded-2xl overflow-hidden cursor-pointer group"
                        style={{
                          background: "rgba(255,255,255,0.04)",
                          border: "1px solid rgba(255,255,255,0.08)",
                        }}
                      >
                        <div className="flex flex-col gap-3">
                          <ItemVisual itemId={item.itemId} />
                          <div className="px-4 pb-4 flex flex-col gap-2">
                          <div>
                            <p className="font-semibold text-sm text-foreground leading-tight">{item.itemName}</p>
                            <p className="text-[10px] text-muted-foreground mt-0.5">{item.creditsCost} cr</p>
                          </div>
                          <button
                            onClick={() => { haptic("medium"); setGiftingItem(item); }}
                            className="flex items-center justify-center gap-1.5 w-full py-1.5 rounded-xl text-xs font-semibold transition-colors"
                            style={{
                              background: "#242426",
                              border: "1px solid rgba(255,255,255,0.08)",
                              color: "#ededed",
                            }}
                          >
                            <Gift className="w-3 h-3" />
                            {t("inventory.send_gift")}
                          </button>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </section>
              )}

              {/* Gifted items history */}
              {giftedItems.length > 0 && (
                <section>
                  <h2 className="text-xs font-bold uppercase tracking-widest text-muted-foreground/70 mb-3">
                    {t("inventory.gifted")} ({giftedItems.length})
                  </h2>
                  <div className="space-y-2">
                    {giftedItems.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center gap-3 px-4 py-3 rounded-2xl"
                        style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.05)" }}
                      >
                        <ItemVisual itemId={item.itemId} compact />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-foreground truncate">{item.itemName}</p>
                          {item.giftedAt && (
                            <p className="text-[10px] text-muted-foreground mt-0.5">
                              {new Date(item.giftedAt).toLocaleDateString()}
                            </p>
                          )}
                        </div>
                        <CheckCircle2 className="w-4 h-4 text-emerald-400/80 flex-shrink-0" />
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </>
          )}
        </div>

        {/* Gift companion picker modal */}
        <AnimatePresence>
          {giftingItem && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-end justify-center"
              style={{ background: "rgba(0,0,0,0.72)", backdropFilter: "blur(8px)" }}
              onClick={(e) => { if (e.target === e.currentTarget) setGiftingItem(null); }}
            >
              <motion.div
                initial={{ y: "100%", scale: 0.97 }}
                animate={{ y: 0, scale: 1 }}
                exit={{ y: "100%", scale: 0.97 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                className="w-full max-w-md rounded-t-3xl overflow-hidden"
                style={{ background: "#1c1c1e", border: "1px solid rgba(255,255,255,0.08)", borderBottom: "none" }}
              >
                <div className="w-10 h-1 rounded-full mx-auto mt-3 mb-4"
                  style={{ background: "rgba(255,255,255,0.15)" }} />

                <div className="px-5 pb-6">
                  <div className="flex items-center gap-3 mb-5">
                    <ItemVisual itemId={giftingItem.itemId} compact />
                    <div>
                      <h3 className="font-serif font-bold text-base">{t("inventory.choose_companion")}</h3>
                      <p className="text-xs text-muted-foreground">{giftingItem.itemName}</p>
                    </div>
                  </div>

                  {conversations.length === 0 ? (
                    <p className="text-sm text-muted-foreground text-center py-6">
                      {t("inventory.no_conversations")}
                    </p>
                  ) : (
                    <div className="space-y-2 max-h-72 overflow-y-auto scrollbar-none">
                      {conversations.map((conv) => (
                        <button
                          key={conv.companionId}
                          onClick={() => setSelectedCompanion(conv.companionId)}
                          className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl transition-colors"
                          style={{
                            background: selectedCompanion === conv.companionId
                              ? "rgba(225,29,72,0.15)"
                              : "rgba(255,255,255,0.04)",
                            border: `1px solid ${selectedCompanion === conv.companionId ? "rgba(225,29,72,0.4)" : "rgba(255,255,255,0.08)"}`,
                          }}
                        >
                          <img
                            src={companionPortraitUrl(conv.companion.id, conv.companion.avatarUrl)}
                            alt={conv.companion.name}
                            className="w-9 h-9 rounded-full object-cover border-2"
                            style={{ borderColor: "rgba(255,255,255,0.12)" }}
                          />
                          <span className="font-medium text-sm">{conv.companion.name}</span>
                          {selectedCompanion === conv.companionId && (
                            <CheckCircle2 className="ml-auto w-4 h-4 flex-shrink-0 text-muted-foreground" />
                          )}
                        </button>
                      ))}
                    </div>
                  )}

                  <div className="flex gap-2 mt-5">
                    <button
                      onClick={() => { setGiftingItem(null); setSelectedCompanion(null); }}
                      className="flex-1 h-11 rounded-2xl font-semibold text-sm"
                      style={{ background: "#242426", border: "1px solid rgba(255,255,255,0.08)" }}
                    >
                      {t("inventory.cancel")}
                    </button>
                    <button
                      disabled={!selectedCompanion || giftMutation.isPending}
                      onClick={() => {
                        if (!selectedCompanion) return;
                        haptic("medium");
                        giftMutation.mutate({ inventoryId: giftingItem.id, companionId: selectedCompanion });
                      }}
                      className="flex-1 h-11 rounded-2xl font-medium text-sm text-[#ededed] disabled:opacity-50 flex items-center justify-center gap-2"
                      style={{
                        background: "#29292c",
                        boxShadow: "none",
                      }}
                    >
                      {giftMutation.isPending ? (
                        <span className="w-4 h-4 border border-white/30 border-t-white rounded-full animate-spin" />
                      ) : (
                        <>
                          <Gift className="w-4 h-4" />
                          {t("inventory.send_gift")}
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </AppLayout>
  );
}
