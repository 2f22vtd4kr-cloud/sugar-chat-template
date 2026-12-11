import { useListCompanions, getListCompanionsQueryKey } from "@workspace/api-client-react";
import { AppLayout } from "@/components/layout/AppLayout";
import { motion } from "framer-motion";
import { Search, X } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useTelegram } from "@/context/TelegramContext";
import { useLocation } from "wouter";
import { useState } from "react";
import { companionPortraitUrl } from "@/lib/artwork";
import { companionsForPreview } from "@/lib/demo-data";

const CHARACTER_AGES: Record<string, number> = { "vivienne-sterling": 40 };

function CompanionAvatar({ src, name }: { src: string; name: string }) {
  const [failed, setFailed] = useState(false);
  const initials = name
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  if (failed) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center gap-2 bg-[#242426]">
        <div className="text-4xl font-sans font-semibold text-[#e4e4e6]">{initials}</div>
        
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={name}
      className="w-full h-full object-cover"
      onError={() => setFailed(true)}
    />
  );
}

export default function Companions() {
  const { haptic } = useTelegram();
  const [, navigate] = useLocation();
  const { data: companions, isLoading } = useListCompanions({ query: { queryKey: getListCompanionsQueryKey() } });
  const [search, setSearch] = useState("");
  const [activeTag, setActiveTag] = useState("all");
  const companionList = companionsForPreview(companions).filter((item) => item.id === "vivienne-sterling");
  const tagsFor = (item: (typeof companionList)[number]) => ((item as typeof item & { tags?: string }).tags || "").split(",").map((tag) => tag.trim().toLowerCase()).filter(Boolean);
  const availableTags = Array.from(new Set(companionList.flatMap(tagsFor)));
  const query = search.trim().toLowerCase();
  const filteredCompanions = companionList.filter((item) => {
    const tags = tagsFor(item);
    const haystack = [item.name, item.personality, item.greetingText, (item as typeof item & { openingScenario?: string; lore?: string }).openingScenario, (item as typeof item & { lore?: string }).lore, ...tags].filter(Boolean).join(" ").toLowerCase();
    return (!query || haystack.includes(query)) && (activeTag === "all" || tags.includes(activeTag));
  });

  const openConversation = (companionId: string) => {
    haptic("medium");
    navigate(`/companions/${companionId}`);
  };

  return (
    <AppLayout>
      <div className="page-companions p-4 pt-4 space-y-4">
        <div className="home-wordmark-row"><img src={`${import.meta.env.BASE_URL}neversleep-wordmark.svg`} alt="SUGAR" width="88" height="25" /></div>
        <div className="companion-discovery-tools">
          <label className="companion-search" aria-label="Search companions by name or trait">
            <Search size={17} strokeWidth={1.5} className="text-muted-foreground" />
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search by name or trait" />
            {search && <button type="button" aria-label="Clear search" onClick={() => setSearch("")}><X size={15} strokeWidth={1.5} /></button>}
          </label>
          <div className="companion-tag-filters" role="group" aria-label="Filter companions by trait">
            {["all", ...availableTags].map((tag) => (
              <button key={tag} type="button" aria-pressed={activeTag === tag} onClick={() => setActiveTag(tag)} className={activeTag === tag ? "is-active" : ""}>
                {tag === "all" ? "All" : tag.replace(/-/g, " ")}
              </button>
            ))}
          </div>
        </div>
        <div className={`companion-discovery-grid grid grid-cols-2 gap-3 ${filteredCompanions.length === 1 ? "has-single-result" : ""}`}>
          {isLoading ? (
            Array(1).fill(0).map((_, i) => (
              <div key={i} className="companion-skeleton-card rounded-xl overflow-hidden">
                <Skeleton className="h-44 w-full rounded-none bg-white/5" />
                <div className="p-3 space-y-1.5">
                  <Skeleton className="h-4 w-2/3 bg-white/5" />
                  <Skeleton className="h-3 w-1/2 bg-white/5" />
                </div>
              </div>
            ))
          ) : filteredCompanions.length ? (
            filteredCompanions.map((companion, i) => (
              <motion.div key={companion.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: Math.min(i * 0.035, 0.28), duration: 0.22 }}>
                <button type="button" className="companion-matte-card" onClick={() => openConversation(companion.id)} aria-label={`Open ${companion.name}`}>
                  <div className="companion-matte-card__portrait">
                    <CompanionAvatar src={companionPortraitUrl(companion.id, companion.avatarUrl)} name={companion.name} />
                  </div>
                  <div className="companion-matte-card__copy">
                    <h3>{companion.name}</h3>
                    <div className="companion-matte-card__meta">
                      {(companion as typeof companion & { age?: number | string }).age ?? CHARACTER_AGES[companion.id] ? <span>Age {(companion as typeof companion & { age?: number | string }).age ?? CHARACTER_AGES[companion.id]}</span> : null}
                      <p>{((companion as typeof companion & { openingScenario?: string; scenario?: string }).openingScenario || (companion as typeof companion & { scenario?: string }).scenario || companion.greetingText || companion.personality || "").slice(0, 92)}</p>
                      {tagsFor(companion).length > 0 && <div className="mt-2 flex flex-wrap gap-1.5">{tagsFor(companion).slice(0, 5).map((tag) => <span key={tag} className="companion-tag-label">{tag.replace(/-/g, " ")}</span>)}</div>}
                    </div>
                  </div>
                </button>
              </motion.div>
            ))
          ) : (
            <div className="companion-no-results">
              <p className="text-sm leading-relaxed text-muted-foreground">No companions match this search or trait.</p>
              <button type="button" onClick={() => { setSearch(""); setActiveTag("all"); }}>Clear filters</button>
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
