import { useGetMe, getGetMeQueryKey, useGetLedger, getGetLedgerQueryKey } from "@workspace/api-client-react";
import { AppLayout } from "@/components/layout/AppLayout";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Coins, Receipt, Star } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";

const STARS_PACKAGES = [
  { id: "starter", label: "Starter Pouch", credits: 50, stars: 50 },
  { id: "popular", label: "Popular Pouch", credits: 200, stars: 175, popular: true },
  { id: "premium", label: "Grand Pouch", credits: 500, stars: 399 },
];

interface WalletSummary { credits: number; dailyCredits: number; purchasedCredits: number; dailyAllowance: number; imageGenerationCost: number; nextResetAt: string; resetTimezone: string }

export default function Credits() {
  const { data: user, isLoading: userLoading } = useGetMe({ query: { queryKey: getGetMeQueryKey() } });
  const { data: ledger, isLoading: ledgerLoading } = useGetLedger({ query: { queryKey: getGetLedgerQueryKey() } });
  const ledgerEntries = Array.isArray(ledger) ? ledger : [];
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [loadingPackage, setLoadingPackage] = useState<string | null>(null);
  const { data: wallet } = useQuery<WalletSummary>({
    queryKey: ["wallet"],
    queryFn: async () => {
      const response = await fetch(`${import.meta.env.BASE_URL}api/users/me/wallet`, { headers: { "x-telegram-init-data": (window as any).Telegram?.WebApp?.initData ?? "dev" } });
      if (!response.ok) throw new Error("Could not load wallet");
      return response.json();
    },
  });

  const isTelegram = typeof window !== "undefined" && !!(window as any).Telegram?.WebApp?.initData;

  const handleStarsPurchase = async (packageId: string) => {
    setLoadingPackage(packageId);
    try {
      const res = await fetch(`${import.meta.env.BASE_URL}api/credits/stars-invoice`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-telegram-init-data": (window as any).Telegram?.WebApp?.initData ?? "dev",
        },
        body: JSON.stringify({ packageId }),
      });

      if (!res.ok) throw new Error("Failed to create invoice");
      const { invoiceLink } = await res.json();

      const tg = (window as any).Telegram?.WebApp;
      if (tg?.openInvoice) {
        tg.openInvoice(invoiceLink, (status: string) => {
          if (status === "paid") {
            toast({
              title: "Payment successful",
              description: "Your credits have been added. It may take a moment to reflect",
            });
            setTimeout(() => {
              queryClient.invalidateQueries({ queryKey: getGetMeQueryKey() });
              queryClient.invalidateQueries({ queryKey: getGetLedgerQueryKey() });
            }, 2000);
          } else if (status === "cancelled") {
            toast({ title: "Payment cancelled" });
          } else if (status === "failed") {
            toast({ variant: "destructive", title: "Payment failed", description: "Please try again." });
          }
        });
      } else {
        // Outside Telegram: open the invoice link directly
        window.open(invoiceLink, "_blank");
      }
    } catch {
      toast({
        variant: "destructive",
        title: "Could not start payment",
        description: "Please try again.",
      });
    } finally {
      setLoadingPackage(null);
    }
  };

  return (
    <AppLayout>
      <div className="page-credits p-4 pt-8 space-y-8">
        {/* Balance header */}
        <header className="relative overflow-hidden rounded-2xl p-6 space-y-2 text-center" style={{ background: "#242426", border: "0", boxShadow: "none" }}>
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="w-12 h-12 rounded-xl mx-auto flex items-center justify-center mb-3" style={{ background: "#353537", border: "0", boxShadow: "none" }}
          >
            <Coins className="w-8 h-8 text-amber-200" />
          </motion.div>
          <motion.h1
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-5xl font-serif font-bold text-white tracking-tight"
          >
            {userLoading ? <Skeleton className="h-10 w-24 mx-auto" /> : (wallet?.credits ?? user?.credits)}
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="text-muted-foreground text-xs font-medium"
          >
            Available Credits
          </motion.p>
        </header>

        <section className="grid grid-cols-2 gap-3">
          <Card className="border-white/10 bg-white/[0.035]"><CardContent className="p-3 space-y-1">
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Daily credits</p>
            <p className="text-xl font-semibold">{wallet?.dailyCredits ?? 0}<span className="text-xs text-muted-foreground"> / {wallet?.dailyAllowance ?? 5}</span></p>
            <p className="text-[10px] text-muted-foreground">Refresh at midnight · Kyiv</p>
          </CardContent></Card>
          <Card className="border-white/10 bg-white/[0.035]"><CardContent className="p-3 space-y-1">
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Purchased & earned</p>
            <p className="text-xl font-semibold">{wallet?.purchasedCredits ?? 0}</p>
            <p className="text-[10px] text-muted-foreground">Never expire</p>
          </CardContent></Card>
        </section>

        <p className="text-center text-xs text-muted-foreground">1 Sugar Credit = 1 text message · Images cost {wallet?.imageGenerationCost ?? 8} credits each.</p>

        {/* Stars payment section */}
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <Star className="w-5 h-5 text-yellow-400 fill-yellow-400" />
            <h2 className="text-xl font-serif">Buy with Telegram Stars</h2>
          </div>
          <p className="text-xs text-muted-foreground">
            Pay securely using Telegram's built-in Stars currency — no card needed.
          </p>
          <div className="grid gap-3">
            {STARS_PACKAGES.map((pkg, i) => (
              <motion.div
                key={pkg.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.15 + i * 0.08 }}
              >
                <Card
                  className={`relative overflow-hidden ${
                    pkg.popular
                      ? "border-yellow-300/40 bg-gradient-to-r from-amber-300/15 to-orange-400/5"
                      : pkg.id === "premium"
                        ? "border-violet-300/25 bg-gradient-to-r from-violet-400/15 to-fuchsia-400/5"
                        : "border-teal-300/25 bg-gradient-to-r from-teal-400/10 to-sky-400/5"
                  }`}
                >
                  {pkg.popular && (
                    <div className="absolute -right-12 top-4 rotate-45 text-[10px] font-medium py-1 w-40 text-center" style={{ background: "#e4e4e6", color: "#111", boxShadow: "none" }}>
                      Best Value
                    </div>
                  )}
                  <CardContent className="p-4 flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-serif font-medium text-base">{pkg.label}</h3>

                      </div>
                      <p className="text-sm text-muted-foreground flex items-center gap-1">
                        <Coins className="w-3.5 h-3.5" />
                        {pkg.credits} credits
                      </p>
                    </div>
                    <Button
                      onClick={() => handleStarsPurchase(pkg.id)}
                      disabled={loadingPackage !== null}
                      className="app-primary-action morph-press min-w-28 gap-1.5 font-medium"
                    >
                      {loadingPackage === pkg.id ? (
                        <span className="text-[#a4a4a8]">Loading</span>
                      ) : (
                        <>
                          <Star className="w-3.5 h-3.5 fill-current" />
                          {pkg.stars} Stars
                        </>
                      )}
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
          {!isTelegram && (
            <p className="text-xs text-muted-foreground text-center mt-2 opacity-60">
              Open this app inside Telegram to pay with Stars.
            </p>
          )}
        </section>

        {/* Ledger */}
        <section className="space-y-4 pb-8">
          <h2 className="text-xl font-serif flex items-center gap-2">
            <Receipt className="w-5 h-5 text-muted-foreground" />
            Transaction History
          </h2>
          <div className="space-y-3">
            {ledgerLoading ? (
              Array(3)
                .fill(0)
                .map((_, i) => <Skeleton key={i} className="h-16 w-full rounded-xl bg-card/50" />)
            ) : !ledgerEntries.length ? (
              <div className="text-center p-6 bg-card/30 rounded-2xl border border-white/5">
                <p className="text-muted-foreground text-sm">No transaction history.</p>
              </div>
            ) : (
              ledgerEntries.map((entry, i) => (
                <motion.div
                  key={entry.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.5 + i * 0.05 }}
                  className="flex items-center justify-between p-3 rounded-xl bg-card/30 border border-white/5"
                >
                  <div className="flex flex-col gap-1">
                    <span className="text-sm font-medium">{entry.description}</span>
                    <span className="text-[10px] text-muted-foreground uppercase tracking-wider">
                      {format(new Date(entry.createdAt), "MMM d, h:mm a")}
                    </span>
                  </div>
                  <div
                    className={`font-mono text-sm font-bold ${
                      entry.amount > 0 ? "text-green-400" : "text-foreground"
                    }`}
                  >
                    {entry.amount > 0 ? "+" : ""}
                    {entry.amount}
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </section>
      </div>
    </AppLayout>
  );
}
