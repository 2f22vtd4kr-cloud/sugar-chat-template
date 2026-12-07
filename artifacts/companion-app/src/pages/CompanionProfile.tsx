import { useGetConversation, getGetConversationQueryKey, useListCompanions, getListCompanionsQueryKey } from "@workspace/api-client-react";
import { AppLayout } from "@/components/layout/AppLayout";
import { conversationForPreview, companionsForPreview } from "@/lib/demo-data";
import { companionPortraitUrl } from "@/lib/artwork";
import { useTelegram } from "@/context/TelegramContext";
import { useLocation } from "wouter";
import { useRef } from "react";
import { ArrowLeft, BookOpen, MessageCircle, UserRound, Sparkles } from "lucide-react";

const CHARACTER_AGES: Record<string, number> = {
  "elena-voss": 27, "mia-reyes": 25, "raven-noir": 29, "hana-sato": 24,
  "lilith-vex": 26, "alex-rivera": 28, "isabella-rose": 27, "nya-miko": 24,
  "rhea-kane": 31, "sophie-laurent": 28, "sylvana-nightwhisper": 30, "victoria-hale": 32,
};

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
  const age = CHARACTER_AGES[companionId];
  const portrait = companion ? companionPortraitUrl(companion.id, companion.avatarUrl) : "";
  const scenario = companion?.greetingText || companion?.personality || "A new story begins with your first conversation.";
  const about = companion?.personality || scenario;
  const affinity = record?.affinity ?? 0;
  const messageCount = record?.messages?.length ?? 0;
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
        <section ref={lorebookRef} className="scroll-mt-5 px-5 pb-10">
          <div className="mb-4 flex items-center justify-between"><div><h2 className="text-[17px] font-semibold tracking-tight">Lorebook</h2><p className="mt-1 text-[11px] text-white/45">The world behind the conversation</p></div><BookOpen size={19} className="text-white/55" /></div>
          <button type="button" onClick={() => { haptic("medium"); navigate("/conversations/" + companionId); }} className="flex w-full items-stretch gap-3 text-left">
            <div className="h-[142px] w-[96px] flex-shrink-0 overflow-hidden rounded-[7px] bg-[#202020]"><img src={portrait} alt="" className="h-full w-full object-cover object-top" /></div>
            <div className="min-w-0 flex-1 py-1"><div className="text-[10px] font-medium uppercase tracking-[0.12em] text-white/45">Opening scenario</div><h3 className="mt-2 text-[14px] font-semibold leading-snug">{companion.name}: The First Chapter</h3><p className="mt-2 line-clamp-4 text-[12px] leading-relaxed text-white/60">{scenario}</p><span className="mt-3 inline-flex items-center gap-1.5 text-[11px] font-medium text-white/80">Enter the story <Sparkles size={12} /></span></div>
          </button>
        </section>
      </div>
    </AppLayout>
  );
}
