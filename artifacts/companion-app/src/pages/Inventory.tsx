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
  starsCost?: number;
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
      style={{ background: "#242426" }}>
      {artwork ? (
        <img src={artwork} alt="" loading="lazy" className="absolute inset-0 w-full h-full object-cover" />
      ) : (
        <span className="absolute inset-0 grid place-items-center text-muted-foreground" aria-hidden="true">
          <Package size={compact ? 20 : 32} strokeWidth={1.5} />
        </span>
      )}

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
          className="sticky top-0 z-40 flex items-center gap-3 px-4 py-3 border-b"
          style={{ background: "#000", borderBottomColor: "#303033", boxShadow: "none" }}
        >
          <button
            onClick={() => { haptic("light"); navigate("/shop"); }}
            className="w-8 h-8 rounded-xl flex items-center justify-center hover:bg-white/10 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h1 className="font-sans font-semibold text-base">{t("inventory.title")}</h1>
            
          </div>
          <div className="ml-auto flex items-center gap-1 px-2.5 py-1 rounded-xl"
            style={{ background: "#242426", border: "0" }}>
            <Package className="w-3 h-3" style={{ color: "#a4a4a8" }} />
            <span className="text-xs font-bold" style={{ color: "#a4a4a8" }}>{ownedItems.length}</span>
          </div>
        </header>

        <div className="flex-1 px-4 py-4 space-y-6 pb-24">
          {isLoading ? (
            <div className="grid grid-cols-2 gap-3">
              {Array(6).fill(0).map((_, i) => (
                <div key={i} className="h-32 rounded-2xl" style={{ background: "rgba(255,255,255,0.04)" }} />
              ))}
            </div>
          ) : ownedItems.length === 0 && giftedItems.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center gap-4 py-20"
            >
              <div className="w-16 h-16 rounded-2xl flex items-center justify-center"
                style={{ background: "#242426", border: "0", boxShadow: "none" }}>
                <Inbox className="w-8 h-8 text-muted-foreground/40" />
              </div>
              <div className="text-center">
                <p className="font-semibold text-muted-foreground">{t("inventory.empty_title")}</p>
                <p className="text-sm text-muted-foreground/60 mt-1">{t("inventory.empty_desc")}</p>
              </div>
              <button
                onClick={() => navigate("/shop")}
                className="px-6 py-3 rounded-lg text-sm font-medium"
                style={{ background: "#e4e4e6", color: "#111", border: "0", boxShadow: "none" }}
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
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: i * 0.04, duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                        className="relative rounded-2xl overflow-hidden cursor-pointer group"
                        style={{
                          background: "#242426",
                          border: "0",
                          boxShadow: "none",
                        }}
                      >
                        <div className="flex flex-col gap-3">
                          <ItemVisual itemId={item.itemId} />
                          <div className="px-3.5 pb-3.5 flex flex-col gap-2">
                          <div>
                            <p className="font-semibold text-sm text-foreground leading-tight">{item.itemName}</p>
                            <p className="text-xs text-muted-foreground mt-1">{item.starsCost ? `${item.starsCost} Telegram Stars` : `${item.creditsCost} credits`}</p>
                          </div>
                          <button
                            onClick={() => { haptic("medium"); setGiftingItem(item); }}
                            className="flex items-center justify-center gap-1.5 w-full py-1.5 rounded-xl text-xs font-semibold transition-colors"
                            style={{
                              background: "#303033",
                              border: "0",
                              color: "#c9c9cd",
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
                  <h2 className="text-xs font-medium text-muted-foreground mb-3">
                    {t("inventory.gifted")} ({giftedItems.length})
                  </h2>
                  <div className="space-y-2">
                    {giftedItems.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center gap-3 px-4 py-3 rounded-2xl"
                        style={{ background: "#242426", border: "0", boxShadow: "none" }}
                      >
                        <ItemVisual itemId={item.itemId} compact />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-foreground truncate">{item.itemName}</p>
                          {item.giftedAt && (
                            <p className="text-xs text-muted-foreground mt-1">
                              {new Date(item.giftedAt).toLocaleDateString()}
                            </p>
                          )}
                        </div>
                        <CheckCircle2 className="w-4 h-4 text-muted-foreground flex-shrink-0" />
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
              className="fixed inset-0 z-[60] flex items-end justify-center"
              style={{ background: "rgba(0,0,0,0.82)", backdropFilter: "none" }}
              onClick={(e) => { if (e.target === e.currentTarget) setGiftingItem(null); }}
            >
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                className="w-full max-w-md rounded-t-3xl overflow-hidden"
                style={{ background: "#242426", border: "0", boxShadow: "none" }}
              >
                <div className="w-10 h-1 rounded-full mx-auto mt-3 mb-4"
                  style={{ background: "#77777d" }} />

                <div className="px-5 pb-6">
                  <div className="flex items-center gap-3 mb-5">
                    <ItemVisual itemId={giftingItem.itemId} compact />
                    <div>
                      <h3 className="font-sans font-semibold text-base">{t("inventory.choose_companion")}</h3>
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
                            background: selectedCompanion === conv.companionId ? "#353537" : "#242426",
                            border: "0",
                          }}
                        >
                          <img
                            src={companionPortraitUrl(conv.companion.id, conv.companion.avatarUrl)}
                            alt={conv.companion.name}
                            className="w-9 h-9 rounded-full object-cover border-2"
                            style={{ borderColor: selectedCompanion === conv.companionId ? "#a4a4a8" : "#38383b" }}
                          />
                          <span className="font-medium text-sm">{conv.companion.name}</span>
                          {selectedCompanion === conv.companionId && (
                            <CheckCircle2 className="ml-auto w-4 h-4 flex-shrink-0" style={{ color: "#a4a4a8" }} />
                          )}
                        </button>
                      ))}
                    </div>
                  )}

                  <div className="flex gap-2 mt-5">
                    <button
                      onClick={() => { setGiftingItem(null); setSelectedCompanion(null); }}
                      className="flex-1 h-11 rounded-2xl font-semibold text-sm"
                      style={{ background: "#353537", border: "0", color: "#e4e4e6", boxShadow: "none" }}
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
                      className="flex-1 h-11 rounded-lg font-medium text-sm disabled:opacity-50 flex items-center justify-center gap-2"
                      style={{ background: "#e4e4e6", color: "#111", border: "0", boxShadow: "none" }}
                    >
                      {giftMutation.isPending ? (
                        <span className="w-2 h-2 rounded-full bg-[#77777d]" />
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
