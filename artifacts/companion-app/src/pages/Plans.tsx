import { AppLayout } from "@/components/layout/AppLayout";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Star, Check } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useTelegram } from "@/context/TelegramContext";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";

function telegramAuthHeaders(): Record<string, string> {
  return { "x-telegram-init-data": (window as any).Telegram?.WebApp?.initData ?? "dev" };
}

interface Plan { id: string; label: string; stars: number; daysValid: number; description: string; benefits: string[]; bonusCredits: number }
interface ActiveSub { id: string; planId: string; expiresAt: string; status: string; plan: Plan }

export default function Plans() {
  const { t } = useTranslation();
  const { haptic } = useTelegram();
  const { toast } = useToast();
  const [loading, setLoading] = useState<string | null>(null);

  const { data: plans, isLoading: plansLoading } = useQuery<Plan[]>({
    queryKey: ["plans"],
    queryFn: () => fetch(`${import.meta.env.BASE_URL}api/plans`, { headers: telegramAuthHeaders() }).then((r) => r.json()),
  });

  const { data: activeSub, isLoading: subLoading, refetch } = useQuery<ActiveSub | null>({
    queryKey: ["plans", "active"],
    queryFn: () => fetch(`${import.meta.env.BASE_URL}api/plans/active`, { headers: telegramAuthHeaders() }).then((r) => r.json()),
  });

  const handleSubscribe = async (planId: string) => {
    setLoading(planId);
    haptic("medium");
    try {
      const res = await fetch(`${import.meta.env.BASE_URL}api/plans/invoice`, {
        method: "POST",
        headers: { ...telegramAuthHeaders(), "Content-Type": "application/json" },
        body: JSON.stringify({ planId }),
      });
      if (!res.ok) throw new Error("Failed to create invoice");
      const { invoiceLink } = await res.json();

      const tg = (window as any).Telegram?.WebApp;
      if (tg?.openInvoice) {
        tg.openInvoice(invoiceLink, (status: string) => {
          if (status === "paid") {
            haptic("heavy");
            toast({ title: "Subscription activated", description: "Your plan is now active" });
            setTimeout(() => refetch(), 2000);
          } else if (status === "cancelled") {
            toast({ title: t("credits.cancelled", "Cancelled") });
          } else if (status === "failed") {
            toast({ variant: "destructive", title: "Payment failed. Please try again." });
          }
        });
      } else {
        window.open(invoiceLink, "_blank");
      }
    } catch {
      toast({ variant: "destructive", title: "Could not start payment. Please try again." });
    } finally {
      setLoading(null);
    }
  };

  const benefitLabel: Record<string, string> = {
    double_daily_credits: "10 daily Sugar Credits instead of 5",
    discounted_images: "Image generation costs 6 credits instead of 8",
    premium_badge: "Sugar Premium profile badge",
    welcome_bonus: "One-time bonus credits included with activation",
  };

  return (
    <AppLayout>
      <div className="page-plans p-4 pt-8 space-y-6 pb-8">
        {/* Active sub */}
        {!subLoading && activeSub && (
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.1 }}>
            <div className="rounded-2xl p-4 text-center space-y-1"
              style={{ background: "#242426", border: "0", boxShadow: "none" }}>
              <p className="text-xs text-primary uppercase tracking-widest font-medium">{t("plans.active_plan")}</p>
              <p className="font-sans text-xl font-semibold text-foreground">{activeSub.plan?.label}</p>
              <p className="text-xs text-muted-foreground">
                {t("plans.expires")} {format(new Date(activeSub.expiresAt), "MMM d, yyyy")}
              </p>
            </div>
          </motion.div>
        )}

        {/* Plan cards */}
        <div className="space-y-4">
          {plansLoading ? (
            Array(2).fill(0).map((_, i) => <Skeleton key={i} className="h-52 w-full rounded-2xl bg-card/50" />)
          ) : (
            plans?.map((plan, i) => {
              const isActive = activeSub?.planId === plan.id;
              const accentColor = "#bfc0c4";
              return (
                <motion.div
                  key={plan.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.15 + i * 0.1 }}
                >
                  <Card className="rounded-2xl overflow-hidden border-0 relative"
                    style={{ border: "0", background: "#242426", boxShadow: "none" }}>
                    <CardContent className="p-5 space-y-4">
                      <div>
                        <h3 className="font-sans text-xl font-semibold">{plan.label}</h3>
                        <p className="text-sm text-muted-foreground mt-1">{plan.description}</p>
                        <p className="text-xs text-muted-foreground mt-1">Includes +{plan.bonusCredits} bonus Sugar Credits when activated.</p>
                      </div>
                      <div className="flex items-baseline gap-1">
                        <Star className="w-5 h-5 text-[#a4a4a8]" strokeWidth={1.5} />
                        <span className="text-3xl font-semibold font-sans">{plan.stars}</span>
                        <span className="text-muted-foreground text-sm">
                          {plan.id === "weekly" ? t("plans.per_week") : t("plans.per_month")}
                        </span>
                      </div>
                      <div className="space-y-1.5">
                        {plan.benefits.map((b) => (
                          <div key={b} className="flex items-center gap-2 text-sm">
                            <Check className="w-3.5 h-3.5 flex-shrink-0" style={{ color: accentColor }} />
                            <span className="text-foreground/80">{benefitLabel[b] ?? b}</span>
                          </div>
                        ))}
                      </div>
                      <Button
                        onClick={() => handleSubscribe(plan.id)}
                        disabled={loading !== null || isActive}
                        className="w-full h-11 rounded-lg font-medium text-base gap-2"
                        style={{ background: "#e4e4e6", color: "#111", border: "0", boxShadow: "none" }}
                      >
                        {loading === plan.id ? (
                          <span className="w-2 h-2 rounded-full bg-[#a4a4a8]" />
                        ) : isActive ? (
                          <><Check className="w-4 h-4" /> {t("plans.active_plan")}</>
                        ) : (
                          <><Star className="w-4 h-4 fill-current" /> {plan.stars} {t("plans.subscribe")}</>
                        )}
                      </Button>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })
          )}
        </div>

        <p className="text-center text-xs text-muted-foreground opacity-70">One-time Telegram Stars payment · no automatic renewal. Text replies cost 1 credit. Images cost 8 credits on Standard or 6 credits while Premium is active.</p>
      </div>
    </AppLayout>
  );
}
