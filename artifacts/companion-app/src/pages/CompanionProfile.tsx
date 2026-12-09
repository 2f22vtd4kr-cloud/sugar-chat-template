import { useGetConversation, getGetConversationQueryKey, useListCompanions, getListCompanionsQueryKey } from "@workspace/api-client-react";
import { AppLayout } from "@/components/layout/AppLayout";
import { conversationForPreview, companionsForPreview } from "@/lib/demo-data";
import { companionPortraitUrl } from "@/lib/artwork";
import { useTelegram } from "@/context/TelegramContext";
import { useLocation } from "wouter";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, BookOpen, MessageCircle, UserRound, Lock, Crown } from "lucide-react";

type CompanionExtra = {
  age?: number | null;
  tags?: string | null;
  openingScenario?: string | null;
  lore?: string | null;
};
type GalleryImage = { id: string; url?: string; previewUrl: string; priceStars: number; unlocked: boolean };
type GalleryResponse = { unlocked: boolean; vip: boolean; requiredPlan: string; monthlyVipStars: number; monthlyVipDays: number; imageCount: number; individualPriceStars: number; images: GalleryImage[] };

const assetUrl = (path: string) => `${import.meta.env.BASE_URL.replace(/\/$/, "")}${path.startsWith("/") ? path : `/${path}`}`;

function PremiumGallery({ companionId, haptic, navigate }: { companionId: string; haptic: (type?: "light" | "medium" | "heavy" | "soft" | "rigid") => void; navigate: (path: string) => void }) {
  const [gallery, setGallery] = useState<GalleryResponse | null>(null);
  const [imageUrls, setImageUrls] = useState<Record<string, string>>({});
  const [imageErrors, setImageErrors] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(true);
  const [buying, setBuying] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [purchaseError, setPurchaseError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const objectUrls: string[] = [];
    async function load() {
      setLoading(true);
      setGallery(null);
      setImageUrls({});
      setImageErrors({});
      try {
        const response = await fetch(assetUrl(`/api/companions/${companionId}/gallery`));
        if (!response.ok) throw new Error("Gallery status unavailable");
        const data = await response.json() as GalleryResponse;
        if (!active) return;
        setGallery(data);

        const unlockedImages = data.images.filter((item) => item.unlocked && item.url);
        const entries = await Promise.all(unlockedImages.map(async (item) => {
          try {
            const imageResponse = await fetch(assetUrl(item.url!));
            if (!imageResponse.ok) throw new Error("Gallery image unavailable");
            const blob = await imageResponse.blob();
            const url = URL.createObjectURL(blob);
            objectUrls.push(url);
            return [item.id, url] as const;
          } catch {
            return [item.id, null] as const;
          }
        }));
        if (active) {
          setImageUrls(Object.fromEntries(entries.filter((entry): entry is readonly [string, string] => entry[1] !== null)));
          setImageErrors(Object.fromEntries(entries.filter((entry) => entry[1] === null).map(([id]) => [id, true])));
        }
      } catch {
        if (active) setGallery(null);
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
      objectUrls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [companionId, refreshKey]);

  const buyImage = async (imageId: string) => {
    setBuying(imageId);
    setPurchaseError(null);
    haptic("medium");
    try {
      const response = await fetch(assetUrl(`/api/companions/${companionId}/gallery/${imageId}/invoice`), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      const result = await response.json() as { invoiceLink?: string; error?: string };
      if (!response.ok || !result.invoiceLink) throw new Error(result.error || "Could not create invoice");

      const tg = (window as any).Telegram?.WebApp;
      if (tg?.openInvoice) {
        tg.openInvoice(result.invoiceLink, (status: string) => {
          if (status === "paid") {
            haptic("heavy");
            // Telegram can report "paid" before the bot's successful_payment
            // update has committed the entitlement. Retry the read so the
            // gallery does not remain visually locked after a valid payment.
            window.setTimeout(() => setRefreshKey((value) => value + 1), 1200);
            window.setTimeout(() => setRefreshKey((value) => value + 1), 4000);
            window.setTimeout(() => setRefreshKey((value) => value + 1), 8000);
          }
        });
      } else {
        window.open(result.invoiceLink, "_blank", "noopener,noreferrer");
      }
    } catch (error) {
      setPurchaseError(error instanceof Error ? error.message : "Could not open the Stars invoice. Please try again.");
    } finally {
      setBuying(null);
    }
  };

  if (loading) return <div className="mt-5 grid grid-cols-2 gap-3">{[0, 1, 2, 3].map((n) => <div key={n} className="aspect-[3/4] animate-pulse rounded-xl bg-white/[0.06]" />)}</div>;
  if (!gallery) return <p className="mt-3 text-xs text-white/45">The gallery is temporarily unavailable. Please try again later.</p>;

  return (
    <>
      {!gallery.vip && (
        <button type="button" onClick={() => { haptic("medium"); navigate("/plans"); }} className="mt-4 flex w-full items-center gap-4 rounded-2xl border border-[#303034] bg-[#1c1c1e] p-4 text-left">
          <div className="grid h-12 w-12 flex-shrink-0 place-items-center rounded-xl bg-[#29292d]"><Lock size={20} className="text-white/75" /></div>
          <div className="min-w-0 flex-1"><div className="flex items-center gap-2 text-sm font-semibold">Monthly VIP <span className="rounded-full bg-white/10 px-2 py-0.5 text-[9px] uppercase tracking-wider text-white/75">All galleries</span></div><p className="mt-1 text-xs leading-relaxed text-white/55">Unlock every companion's private gallery for {gallery.monthlyVipStars} Telegram Stars · {gallery.monthlyVipDays} days.</p></div>
          <Crown size={18} className="flex-shrink-0 text-white/70" />
        </button>
      )}
      {purchaseError && <p role="alert" className="mt-3 rounded-xl border border-rose-300/20 bg-rose-400/10 px-3 py-2 text-xs text-rose-100/85">{purchaseError}</p>}
      <div className="mt-3 grid grid-cols-2 gap-3">
        {gallery.images.map((item, index) => (
          <div key={item.id} className="relative aspect-[3/4] overflow-hidden rounded-xl border border-[#303034] bg-[#1c1c1e]">
            {item.unlocked ? (
              imageUrls[item.id] ? (
                <img src={imageUrls[item.id]} alt={`Vivienne Sterling private portrait ${index + 1}`} className="h-full w-full object-cover" />
              ) : (
                <div role="status" className="flex h-full w-full items-center justify-center bg-[#1c1c1e] px-3 text-center text-[11px] leading-relaxed text-white/55">
                  {imageErrors[item.id] ? "Your portrait is unlocked, but it could not be loaded. Please retry." : "Loading your portrait…"}
                </div>
              )
            ) : (
              <>
                <img src={assetUrl(item.previewUrl)} alt="Blurred private portrait teaser" draggable={false} className="h-full w-full select-none object-cover" />
                <div className="absolute inset-0 bg-black/20" />
                <button type="button" disabled={buying !== null} onClick={() => void buyImage(item.id)} className="absolute inset-x-2 bottom-2 flex items-center justify-center rounded-full border border-white/20 bg-black/80 px-2 py-2 text-[10px] font-semibold text-white backdrop-blur-md disabled:opacity-60">
                  {buying === item.id ? <span className="mr-1.5 h-3 w-3 animate-spin rounded-full border border-white/30 border-t-white" /> : <Lock size={11} className="mr-1.5" />}
                  {buying === item.id ? "Opening invoice…" : `Unlock · ${item.priceStars} Stars`}
                </button>
              </>
            )}
          </div>
        ))}
      </div>
    </>
  );
}

export default function CompanionProfile({ companionId }: { companionId: string }) {
  const { haptic } = useTelegram();
  const [, navigate] = useLocation();
  const aboutRef = useRef<HTMLElement>(null);
  const lorebookRef = useRef<HTMLElement>(null);
  const { data } = useGetConversation(companionId, { query: { queryKey: getGetConversationQueryKey(companionId) } });
  const { data: companionData } = useListCompanions({ query: { queryKey: getListCompanionsQueryKey() } });
  const preview = conversationForPreview(companionId);
  const record = data && typeof data === "object" && "companion" in data ? data as typeof preview : preview;
  const companion = companionsForPreview(companionData).find((item) => item.id === companionId) || record?.companion;
  const extra = (companion ?? {}) as CompanionExtra;
  const age = extra.age;
  const portrait = companion ? companionPortraitUrl(companion.id, companion.avatarUrl) : "";
  const scenario = extra.openingScenario || companion?.greetingText || companion?.personality || "A new story begins with your first conversation.";
  const about = companion?.personality || scenario;
  const affinity = record?.affinity ?? 0;
  const messageCount = record?.messages?.length ?? 0;
  const tags = (extra.tags || "").split(",").map((tag) => tag.trim()).filter(Boolean);
  const lore = extra.lore || "Every companion has a story that unfolds through your conversations.";
  const goTo = (tab: "about" | "lorebook") => {
    haptic("light");
    (tab === "about" ? aboutRef.current : lorebookRef.current)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  if (!companion) return <AppLayout><div className="min-h-[70dvh] grid place-items-center bg-black px-6 text-center text-sm text-white/60">This character profile is unavailable.</div></AppLayout>;

  return (
    <AppLayout>
      <div className="min-h-[100dvh] bg-black pb-8 text-white">
        <header className="flex h-12 items-center gap-3 bg-black px-4">
          <button type="button" onClick={() => { haptic("light"); navigate("/companions"); }} aria-label="Back to companions" className="grid h-9 w-9 place-items-center text-white/85"><ArrowLeft size={20} /></button>
          <span className="min-w-0 flex-1 truncate text-sm font-semibold">{companion.name}</span>
          <span className="text-[11px] text-white/45">Character</span>
        </header>
        <div className="relative h-[150px] overflow-visible bg-[#111111]">
          <img src={portrait} alt="" aria-hidden="true" className="h-full w-full object-cover object-[center_34%] opacity-70" />
          <div className="absolute inset-0 bg-gradient-to-b from-black/10 via-transparent to-black/80" />
          <div className="absolute -bottom-11 left-5 h-[104px] w-[104px] overflow-hidden rounded-full border-[5px] border-black bg-[#222222]">
            <img src={portrait} alt={companion.name} className="h-full w-full object-cover object-top" />
          </div>
        </div>
        <section className="px-5 pb-4 pt-[54px]">
          <h1 className="text-[28px] font-bold leading-tight tracking-[-0.035em]">{companion.name}</h1>
          <div className="mt-4 grid grid-cols-3 divide-x divide-white/10">
            <div className="pr-3"><div className="text-[19px] font-semibold tabular-nums">{age ?? "—"}</div><div className="text-[11px] text-white/50">Age</div></div>
            <div className="px-3"><div className="text-[19px] font-semibold tabular-nums">{affinity}</div><div className="text-[11px] text-white/50">Connection</div></div>
            <div className="pl-3"><div className="text-[19px] font-semibold tabular-nums">{messageCount}</div><div className="text-[11px] text-white/50">Messages</div></div>
          </div>
          <p className="mt-4 max-w-[38ch] text-[13px] leading-[1.55] text-white/75">{about}</p>
          {tags.length > 0 && <div className="mt-3 flex flex-wrap gap-2">{tags.map((tag) => <span key={tag} className="rounded-full border border-white/10 bg-white/[0.045] px-2.5 py-1 text-[10px] capitalize tracking-wide text-white/65">{tag.replace(/-/g, " ")}</span>)}</div>}
          <button type="button" onClick={() => { haptic("medium"); navigate("/conversations/" + companionId); }} className="mt-5 flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#292929] text-[13px] font-semibold text-white transition-colors active:bg-[#383838]"><MessageCircle size={15} /> Start conversation</button>
          <div className="mt-4 flex items-center justify-center gap-8 text-white/55">
            <button type="button" onClick={() => goTo("about")} className="grid h-10 w-10 place-items-center" aria-label="About this character"><UserRound size={21} /></button>
            <button type="button" onClick={() => goTo("lorebook")} className="grid h-10 w-10 place-items-center text-white" aria-label="Lorebook"><BookOpen size={22} /></button>
            <button type="button" onClick={() => { haptic("medium"); navigate("/conversations/" + companionId); }} className="grid h-10 w-10 place-items-center" aria-label="Open chat"><MessageCircle size={21} /></button>
          </div>
        </section>
        <section ref={aboutRef} className="scroll-mt-5 px-5 pb-6">
          <h2 className="text-[16px] font-semibold tracking-tight">About</h2>
          <p className="mt-2 text-[13px] leading-relaxed text-white/65">{about}</p>
          <p className="mt-3 text-[13px] leading-relaxed text-white/65">{scenario}</p>
        </section>
        <section ref={lorebookRef} className="scroll-mt-5 px-5 pb-8">
          <div className="mb-4 flex items-center justify-between"><div><h2 className="text-[17px] font-semibold tracking-tight">Lorebook</h2><p className="mt-1 text-[11px] text-white/45">The world behind the conversation</p></div><BookOpen size={19} className="text-white/55" /></div>
          <div className="rounded-xl border border-[#303034] bg-[#1c1c1e] p-4">
            <div className="text-[10px] font-medium uppercase tracking-[0.12em] text-white/45">Opening chapter</div>
            <h3 className="mt-2 text-[15px] font-semibold">{companion.name}: The Sterling Archive</h3>
            <p className="mt-2 text-[12px] leading-relaxed text-white/65">{lore}</p>
            <p className="mt-3 text-[11px] leading-relaxed text-white/45">{scenario}</p>
          </div>
        </section>
        {companionId === "vivienne-sterling" && (
          <section className="px-5 pb-10">
            <div className="mb-2 flex items-center justify-between"><div><h2 className="text-[17px] font-semibold tracking-tight">Private album</h2><p className="mt-1 text-[11px] text-white/45">Exclusive portraits from Sterling House</p></div><Crown size={19} className="text-white/65" /></div>
            <PremiumGallery companionId={companionId} haptic={haptic} navigate={navigate} />
          </section>
        )}
      </div>
    </AppLayout>
  );
}
