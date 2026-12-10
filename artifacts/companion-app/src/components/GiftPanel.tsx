import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useTranslation } from "react-i18next";
import { useTelegram } from "@/context/TelegramContext";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { CheckCircle2, Flower2, Gem, Heart, Star } from "lucide-react";

export interface GiftResult {
  newAffinity: number;
  affinityGain: number;
  newlyReachedMilestones: number[];
  milestoneRewardCredits: number;
}

interface GiftPanelProps {
  companionId: string;
  userCredits: number;
  onGiftSent: (result: GiftResult) => void;
}

const GIFT_TYPES = [
  { id: "rose", labelKey: "gifts.rose", cost: 2, affinityGain: 3, Icon: Flower2 },
  { id: "heart", labelKey: "gifts.heart", cost: 5, affinityGain: 8, Icon: Heart },
  { id: "diamond", labelKey: "gifts.diamond", cost: 15, affinityGain: 25, Icon: Gem },
  { id: "star", labelKey: "gifts.star", cost: 30, affinityGain: 50, Icon: Star },
] as const;

export function GiftPanel({ companionId, userCredits, onGiftSent }: GiftPanelProps) {
  const { t } = useTranslation();
  const { haptic } = useTelegram();
  const { toast } = useToast();
  const [sending, setSending] = useState<string | null>(null);
  const [lastSent, setLastSent] = useState<string | null>(null);

  const sendGift = async (giftType: string, cost: number) => {
    if (sending) return;
    if (userCredits < cost) {
      haptic("heavy");
      toast({ variant: "destructive", title: t("gifts.not_enough"), description: `Need ${cost} credits` });
      return;
    }

    haptic("medium");
    setSending(giftType);

    try {
      const res = await fetch(`${import.meta.env.BASE_URL}api/conversations/${companionId}/gift`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ giftType }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error ?? "Failed to send gift");
      }

      const result: GiftResult = await res.json();
      haptic("heavy");
      setLastSent(giftType);
      setTimeout(() => setLastSent(null), 2000);
      onGiftSent(result);
    } catch (err: any) {
      haptic("heavy");
      toast({ variant: "destructive", title: err.message ?? "Failed to send gift" });
    } finally {
      setSending(null);
    }
  };

  return (
    <div className="flex items-center justify-between gap-1.5 px-1">
      <span className="text-xs text-muted-foreground flex-shrink-0 opacity-60">
        {t("gifts.title")}
      </span>
      <div className="flex items-center gap-1.5 flex-1 justify-end">
        {GIFT_TYPES.map((gift) => {
          const isLoading = sending === gift.id;
          const isSent = lastSent === gift.id;
          const canAfford = userCredits >= gift.cost;
          const Icon = gift.Icon;

          return (
            <motion.button
              key={gift.id}
              onClick={() => sendGift(gift.id, gift.cost)}
              disabled={!!sending}
              whileTap={{ scale: 0.98 }}
              className={cn(
                "flex flex-col items-center gap-1 px-2.5 py-2 rounded-xl transition-colors duration-150 min-w-[54px]",
                !canAfford && "opacity-40"
              )}
              style={{ background: isSent ? "#353537" : "#242426", border: "0", boxShadow: "none" }}
            >
              <AnimatePresence mode="wait">
                {isLoading ? (
                  <motion.div
                    key="loading"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1, rotate: 360 }}
                    transition={{ rotate: { duration: 0.8, repeat: Infinity, ease: "linear" } }}
                    className="w-4 h-4 border-2 border-[#77777b] border-t-[#e4e4e6] rounded-full"
                  />
                ) : isSent ? (
                  <motion.span
                    key="sent"
                    initial={{ scale: 0, rotate: -20 }}
                    animate={{ scale: 1, rotate: 0 }}
                    exit={{ scale: 0 }}
                    transition={{ type: "spring", stiffness: 400, damping: 15 }}
                    className="text-base"
                  >
                    <CheckCircle2 size={17} strokeWidth={1.5} />
                  </motion.span>
                ) : (
                  <motion.span key="idle" className="text-[#c9c9cd]"><Icon size={17} strokeWidth={1.5} /></motion.span>
                )}
              </AnimatePresence>
              <span className="text-[11px] font-medium text-muted-foreground">
                {gift.cost} credits
              </span>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
