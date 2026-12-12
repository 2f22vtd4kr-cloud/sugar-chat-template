import { useGetConversation, getGetConversationQueryKey, getGetMeQueryKey, getListConversationsQueryKey } from "@workspace/api-client-react";
import type { ConversationWithMessages, Message } from "@workspace/api-client-react";
import { motion, AnimatePresence } from "framer-motion";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { ArrowLeft, MessageSquare, ExternalLink, Image as ImageIcon, ImagePlus, Coins, X, RotateCcw, Trash2, Send, Menu, ChevronUp } from "lucide-react";
import { useLocation } from "wouter";
import { useTranslation } from "react-i18next";
import { useTelegram } from "@/context/TelegramContext";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { format } from "date-fns";
import { useQueryClient } from "@tanstack/react-query";
import { GiftPanel, type GiftResult } from "@/components/GiftPanel";
import { MilestoneCelebration } from "@/components/MilestoneCelebration";
import { companionPortraitUrl } from "@/lib/artwork";
import { CompanionMoodBoard } from "@/components/CompanionMoodBoard";
import { conversationForPreview } from "@/lib/demo-data";
import { AppLayout } from "@/components/layout/AppLayout";

interface ConversationDetailProps {
  companionId: string;
}

function ChatBubble({ message, avatarUrl }: { message: Message; avatarUrl: string }) {
  const isUser = message.sender === "user";
  const isImage = message.type === "image";

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
      className={`flex items-end gap-2 ${isUser ? "flex-row-reverse" : "flex-row"}`}
    >
      {!isUser && (
        <img src={avatarUrl} alt="companion"
          className="w-7 h-7 rounded-full object-cover flex-shrink-0 mb-1 border object-[center_0%]"
          style={{ borderColor: "#303033" }} />
      )}
      <div
        className={`max-w-[75%] rounded-2xl overflow-hidden ${isUser ? "rounded-br-sm" : "rounded-bl-sm"}`}
        style={isUser
          ? { background: "#e4e4e6", color: "#111" }
          : { background: "#242426", color: "#e4e4e6", border: "0" }}
      >
        {isImage && message.mediaUrl ? (
          <div className="relative">
            <img src={message.mediaUrl} alt="companion image" className="w-full max-w-[220px] object-cover rounded-2xl"
              style={isUser ? {} : { borderRadius: "1rem 1rem 1rem 0.25rem" }} />
            <div className="absolute bottom-1.5 right-2 flex items-center gap-1 rounded-full px-1.5 py-0.5" style={{ background: "#242426" }}>
              <ImageIcon className="w-2.5 h-2.5" style={{ color: "#c9c9cd" }} />
            </div>
          </div>
        ) : (
          <div className="px-3 py-2">
            <p className={`text-sm leading-relaxed ${isUser ? "text-white" : "text-foreground"}`}>{message.content}</p>
          </div>
        )}
      </div>
    </motion.div>
  );
}

function telegramAuthHeaders(): Record<string, string> {
  return { "x-telegram-init-data": (window as any).Telegram?.WebApp?.initData ?? "dev" };
}

function isConversationWithMessages(value: unknown): value is ConversationWithMessages {
  if (!value || typeof value !== "object" || !("companion" in value) || !("messages" in value)) return false;
  return Boolean(value.companion && typeof value.companion === "object" && Array.isArray(value.messages));
}

function MessageTimestamp({ createdAt }: { createdAt: string }) {
  return (
    <div className="flex justify-center">
      <span className="text-[10px] text-muted-foreground/60 px-2 py-0.5 rounded-full"
        style={{ background: "#242426" }}>
        {format(new Date(createdAt), "MMM d · h:mm a")}
      </span>
    </div>
  );
}

export default function ConversationDetail({ companionId }: ConversationDetailProps) {
  const { t } = useTranslation();
  const { haptic } = useTelegram();
  const [, navigate] = useLocation();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const qc = useQueryClient();

  // Live affinity & milestone state
  const [liveAffinity, setLiveAffinity] = useState<number | null>(null);
  const [pendingMilestones, setPendingMilestones] = useState<number[]>([]);
  const [celebratingMilestone, setCelebratingMilestone] = useState<number | null>(null);
  const [milestoneRewardCredits, setMilestoneRewardCredits] = useState(0);
  const [moodBoardOpen, setMoodBoardOpen] = useState(false);
  const [manageAction, setManageAction] = useState<"restart" | "delete" | null>(null);
  const [manageBusy, setManageBusy] = useState(false);
  const [manageError, setManageError] = useState("");
  const [draftMessage, setDraftMessage] = useState("");
  const [sendingMessage, setSendingMessage] = useState(false);
  const [sendError, setSendError] = useState("");
  const [userCredits, setUserCredits] = useState(0);
  const [dailyCredits, setDailyCredits] = useState(0);
  const [imageCost, setImageCost] = useState(8);
  const [imageSheetOpen, setImageSheetOpen] = useState(false);
  const [imagePrompt, setImagePrompt] = useState("");
  const [imageGenerating, setImageGenerating] = useState(false);
  const [imageError, setImageError] = useState("");
  const [showTopUp, setShowTopUp] = useState(false);
  const [shopSuggestion, setShopSuggestion] = useState<{ itemId: string; itemName: string; reason: string } | null>(null);
  const [lowBalanceHint, setLowBalanceHint] = useState(false);
  const [chatMenuOpen, setChatMenuOpen] = useState(false);

  const { data: fetchedConversation, isLoading } = useGetConversation(companionId, {
    query: { queryKey: getGetConversationQueryKey(companionId) },
  });
  const hasLiveConversation = isConversationWithMessages(fetchedConversation);
  const conversation = hasLiveConversation ? fetchedConversation : conversationForPreview(companionId);
  const isPreviewConversation = !hasLiveConversation && Boolean(conversation);

  const affinity = liveAffinity ?? conversation?.affinity ?? 0;

  // Scroll to bottom when messages load
  useEffect(() => {
    if (conversation?.messages?.length) {
      messagesEndRef.current?.scrollIntoView({ behavior: "instant" });
    }
  }, [conversation?.messages?.length]);

  // Process pending milestone queue (one at a time)
  useEffect(() => {
    if (pendingMilestones.length > 0 && celebratingMilestone === null) {
      const [next, ...rest] = pendingMilestones;
      setCelebratingMilestone(next);
      setPendingMilestones(rest);
    }
  }, [pendingMilestones, celebratingMilestone]);

  const handleGiftSent = (result: GiftResult) => {
    setLiveAffinity(result.newAffinity);
    qc.invalidateQueries({ queryKey: getGetConversationQueryKey(companionId) });
    qc.invalidateQueries({ queryKey: getGetMeQueryKey() });

    if (result.newlyReachedMilestones.length > 0) {
      setMilestoneRewardCredits(result.milestoneRewardCredits);
      setPendingMilestones((prev) => [...prev, ...result.newlyReachedMilestones]);
    }
    // Scroll to bottom after companion reaction loads
    setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }), 800);
  };

  const handleMilestoneClose = () => {
    haptic("heavy");
    setCelebratingMilestone(null);
  };

  const refreshWallet = async () => {
    const response = await fetch(`${import.meta.env.BASE_URL}api/users/me/wallet`, { headers: telegramAuthHeaders() });
    if (!response.ok) return;
    const wallet = await response.json() as { credits: number; dailyCredits: number; imageGenerationCost: number };
    setUserCredits(wallet.credits);
    setDailyCredits(wallet.dailyCredits);
    setImageCost(wallet.imageGenerationCost);
    setLowBalanceHint(wallet.credits > 0 && wallet.credits <= 3);
  };

  useEffect(() => { void refreshWallet(); }, []);

  const handleSendMessage = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const content = draftMessage.trim();
    if (!content || sendingMessage || isPreviewConversation) return;

    setSendingMessage(true);
    setSendError("");
    haptic("light");
    try {
      const response = await fetch(`${import.meta.env.BASE_URL}api/conversations/${companionId}/messages`, {
        method: "POST",
        headers: { ...telegramAuthHeaders(), "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
      });
      const result = await response.json().catch(() => ({})) as {
        error?: string; code?: string; creditsRemaining?: number;
        shopSuggestion?: { itemId: string; itemName: string; reason: string } | null;
      };
      if (!response.ok) {
        if (response.status === 402) {
          setShowTopUp(true);
          return;
        }
        throw new Error(result.error || "Your message could not be sent. Please try again.");
      }

      setDraftMessage("");
      if (typeof result.creditsRemaining === "number") setUserCredits(result.creditsRemaining);
      setShopSuggestion(result.shopSuggestion ?? null);
      await Promise.all([
        refreshWallet(),
        qc.invalidateQueries({ queryKey: getGetConversationQueryKey(companionId) }),
        qc.invalidateQueries({ queryKey: getGetMeQueryKey() }),
        qc.invalidateQueries({ queryKey: getListConversationsQueryKey() }),
      ]);
      window.setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }), 80);
    } catch (error) {
      setSendError(error instanceof Error ? error.message : "Your message could not be sent. Please try again.");
    } finally {
      setSendingMessage(false);
    }
  };

  const handleGenerateImage = async () => {
    const prompt = imagePrompt.trim();
    if (!prompt || imageGenerating || isPreviewConversation) return;
    setImageGenerating(true);
    setImageError("");
    haptic("medium");
    try {
      const response = await fetch(`${import.meta.env.BASE_URL}api/conversations/${companionId}/images`, {
        method: "POST",
        headers: { ...telegramAuthHeaders(), "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      });
      const result = await response.json().catch(() => ({})) as { error?: string; creditsRemaining?: number };
      if (!response.ok) {
        if (response.status === 402) {
          setImageError(result.error || `This image costs ${imageCost} credits. Top up to create it.`);
          setShowTopUp(true);
          return;
        }
        throw new Error(result.error || "Image generation failed. Please try again.");
      }
      setImageSheetOpen(false);
      setImagePrompt("");
      if (typeof result.creditsRemaining === "number") setUserCredits(result.creditsRemaining);
      await Promise.all([
        refreshWallet(),
        qc.invalidateQueries({ queryKey: getGetConversationQueryKey(companionId) }),
        qc.invalidateQueries({ queryKey: getGetMeQueryKey() }),
      ]);
      window.setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }), 120);
    } catch (error) {
      setImageError(error instanceof Error ? error.message : "Image generation failed. Please try again.");
    } finally {
      setImageGenerating(false);
    }
  };

  const handleBack = () => { haptic("light"); navigate("/conversations"); };

  const runManageAction = async () => {
    if (!manageAction || isPreviewConversation) return;
    setManageBusy(true); setManageError("");
    try {
      const endpoint = `${import.meta.env.BASE_URL}api/conversations/${companionId}`;
      const response = await fetch(manageAction === "restart" ? `${endpoint}/reset` : endpoint, { method: manageAction === "restart" ? "POST" : "DELETE" });
      if (!response.ok) throw new Error("That action could not be completed. Please try again.");
      await Promise.all([qc.invalidateQueries({ queryKey: getGetConversationQueryKey(companionId) }), qc.invalidateQueries({ queryKey: getListConversationsQueryKey() })]);
      if (manageAction === "delete") navigate("/conversations");
      setManageAction(null);
    } catch (error) { setManageError(error instanceof Error ? error.message : "That action could not be completed."); }
    finally { setManageBusy(false); }
  };
  const handleContinueInBot = () => {
    haptic("medium");
    const botUsername = import.meta.env.VITE_BOT_USERNAME as string | undefined;
    const deepLink = botUsername ? `https://t.me/${botUsername}?start=companion_${companionId}` : undefined;
    if (deepLink) {
      const openTelegramLink = (window as any).Telegram?.WebApp?.openTelegramLink as ((url: string) => void) | undefined;
      if (openTelegramLink) openTelegramLink(deepLink);
      else window.open(deepLink, "_blank");
      return;
    }
    (window as any).Telegram?.WebApp?.close?.() ?? navigate("/conversations");
  };

  const messages = conversation?.messages ?? [];
  const shouldShowTimestamp = (i: number) =>
    i === 0 || new Date(messages[i].createdAt).getTime() - new Date(messages[i - 1].createdAt).getTime() > 10 * 60 * 1000;



  return (
    <AppLayout showNavigation={false}>
    <div className="conversation-page h-[100dvh] min-h-0 flex flex-col max-w-md mx-auto relative overflow-hidden">
      {/* Milestone celebration overlay */}
      {celebratingMilestone !== null && conversation && (
        <MilestoneCelebration
          milestone={celebratingMilestone}
          companionName={conversation.companion.name}
          companionAvatar={companionPortraitUrl(conversation.companion.id, conversation.companion.avatarUrl)}
          rewardCredits={milestoneRewardCredits}
          onClose={handleMilestoneClose}
        />
      )}

      {imageSheetOpen && <div className="fixed inset-0 z-[120] flex items-end justify-center bg-black/75 p-3" role="presentation" onClick={() => !imageGenerating && setImageSheetOpen(false)}>
        <div className="w-full max-w-md rounded-3xl border p-5 space-y-4" role="dialog" aria-modal="true" aria-label="Generate an image" onClick={(event) => event.stopPropagation()} style={{ background: "#171719", borderColor: "#38383b" }}>
          <div className="flex items-start justify-between gap-3">
            <div><p className="text-[10px] uppercase tracking-[.2em] text-muted-foreground">In-chat image studio</p><h2 className="mt-1 font-serif text-xl">Create a moment</h2><p className="mt-1 text-xs text-muted-foreground">Your image will appear in this conversation.</p></div>
            <button type="button" onClick={() => setImageSheetOpen(false)} disabled={imageGenerating} aria-label="Close image studio" className="grid h-9 w-9 place-items-center rounded-full" style={{ background: "#303033" }}><X size={15}/></button>
          </div>
          <textarea value={imagePrompt} onChange={(event) => setImagePrompt(event.target.value)} maxLength={600} rows={3} placeholder="Describe the image you would like to create…" disabled={imageGenerating}
            className="w-full resize-none rounded-2xl border p-3 text-sm outline-none" style={{ background: "#09090a", borderColor: "#38383b", color: "#f5f5f7" }} />
          <div className="flex items-center justify-between rounded-xl px-3 py-2" style={{ background: "#242426" }}>
            <div><p className="text-xs font-semibold">Image generation</p><p className="text-[10px] text-muted-foreground">{userCredits} credits available</p></div>
            <p className="text-sm font-semibold">{imageCost} credits</p>
          </div>
          {imageError && <p role="alert" className="text-xs text-[#e4b2b2]">{imageError}</p>}
          {userCredits < imageCost && <p className="text-[11px] text-muted-foreground">You need {imageCost - userCredits} more credits to create this image.</p>}
          {userCredits < imageCost && <button type="button" onClick={() => { setImageSheetOpen(false); navigate("/shop?tab=credits"); }} className="h-10 w-full rounded-xl text-xs font-semibold" style={{ background: "#303033", color: "#e4e4e6" }}>Top up with Telegram Stars</button>}
          <button type="button" onClick={() => void handleGenerateImage()} disabled={!imagePrompt.trim() || imageGenerating || userCredits < imageCost}
            className="h-12 w-full rounded-2xl text-sm font-semibold disabled:opacity-40 flex items-center justify-center gap-2" style={{ background: "#e4e4e6", color: "#111" }}>
            {imageGenerating ? "Creating your image…" : `Generate image · ${imageCost} credits`}
          </button>
          <p className="text-[10px] text-center text-muted-foreground/60">The price is shown before generation. Failed generations are refunded.</p>
        </div>
      </div>}
      {showTopUp && <div className="fixed inset-0 z-[130] flex items-center justify-center bg-black/80 p-5" role="presentation" onClick={() => setShowTopUp(false)}>
        <div className="w-full max-w-sm rounded-3xl border p-5 space-y-3" role="dialog" aria-modal="true" aria-label="Top up Sugar Credits" onClick={(event) => event.stopPropagation()} style={{ background: "#171719", borderColor: "#38383b" }}>
          <div className="flex items-center gap-2"><Coins className="h-5 w-5" style={{ color: "#d8b49d" }}/><p className="font-serif text-xl">You're out of credits</p></div>
          <p className="text-sm leading-relaxed text-muted-foreground">Top up with Telegram Stars to keep chatting and creating. Your messages and images are charged only when the action succeeds.</p>
          <p className="text-xs text-muted-foreground">Daily free credits refresh at midnight Kyiv time. Purchased credits never expire.</p>
          <button type="button" onClick={() => { setShowTopUp(false); navigate("/shop?tab=credits"); }} className="h-11 w-full rounded-xl text-sm font-semibold" style={{ background: "#e4e4e6", color: "#111" }}>Top up Sugar Credits</button>
          <button type="button" onClick={() => setShowTopUp(false)} className="h-10 w-full rounded-xl text-xs text-muted-foreground">Not now</button>
        </div>
      </div>}
      {/* Companion moodboard — reopened from the chat avatar */}
      <AnimatePresence>
        {moodBoardOpen && conversation && (
          <motion.div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-5"
            role="presentation"
            onClick={() => setMoodBoardOpen(false)}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          >
            <motion.div
              className="relative w-full max-w-sm aspect-[.72] max-h-[82dvh] overflow-hidden rounded-2xl"
              style={{ background: "#242426", border: "0", boxShadow: "none" }}
              role="dialog" aria-modal="true" aria-label={`${conversation.companion.name} moodboard`}
              onClick={(event) => event.stopPropagation()}
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              transition={{ type: "spring", stiffness: 300, damping: 28 }}
            >
              <img src={companionPortraitUrl(conversation.companion.id, conversation.companion.avatarUrl)} alt="" aria-hidden="true"
                className="absolute inset-0 h-full w-full object-cover object-[center_25%]" />
              <div className="absolute inset-0" style={{ background: "rgba(0,0,0,0.42)" }} />
              <CompanionMoodBoard id={conversation.companion.id} name={conversation.companion.name} personality="" />
              <button type="button" onClick={() => setMoodBoardOpen(false)} aria-label="Close moodboard"
                className="absolute right-3 top-3 z-10 grid h-10 w-10 place-items-center rounded-full bg-[#353537] text-[#e4e4e6] border-0">
                <X className="h-4 w-4" />
              </button>
              <div className="absolute bottom-4 left-4 right-4 z-10 pointer-events-none">
                <p className="font-serif text-2xl font-semibold text-white">{conversation.companion.name}</p>
                <p className="mt-1 text-xs text-white/75">A closer look at their world</p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <header className="conversation-header sticky top-0 z-40 flex flex-shrink-0 items-center gap-3 px-4 py-3 border-b"
        style={{ background: "#000", backdropFilter: "none", WebkitBackdropFilter: "none", borderBottomColor: "#303033" }}>
        <button onClick={handleBack} className="w-8 h-8 rounded-xl flex items-center justify-center hover:bg-white/10 transition-colors">
          <ArrowLeft className="w-4 h-4 text-foreground" />
        </button>

        {isLoading ? (
          <>
            <Skeleton className="w-9 h-9 rounded-full bg-white/5" />
            <div className="flex-1 space-y-1.5"><Skeleton className="h-3.5 w-24 bg-white/5" /><Skeleton className="h-3 w-16 bg-white/5" /></div>
          </>
        ) : (
          <>
            <button type="button" className="relative rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a4a4a8]"
              onClick={() => { haptic("light"); setMoodBoardOpen(true); }} aria-label={`Open ${conversation?.companion.name} moodboard`}>
              <img src={conversation ? companionPortraitUrl(conversation.companion.id, conversation.companion.avatarUrl) : companionId === "vivienne-sterling" ? companionPortraitUrl(companionId, "/companions/vivienne-sterling.webp") : ""} alt=""
                className="w-9 h-9 rounded-full object-cover border" style={{ borderColor: "#303033", objectPosition: "center 0%" }} />
            </button>
            <div className="flex-1 min-w-0">
              <h2 className="font-sans font-semibold text-sm text-foreground truncate">{conversation?.companion.name ?? (companionId === "vivienne-sterling" ? "Vivienne Sterling" : "Companion")}</h2>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="text-xs text-[#a4a4a8]">Age 40</span>
                <div className="h-1 w-14 rounded-full overflow-hidden" style={{ background: "#303033" }}>
                  <motion.div className="h-full w-full rounded-full" initial={false} animate={{ scaleX: Math.min(affinity, 100) / 100 }} transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }} style={{ background: "#a4a4a8", transformOrigin: "left center" }} />
                </div>
                <span className="text-xs font-medium text-[#a4a4a8]">{t("conversations.affinity_label")} {affinity}</span>
              </div>
            </div>
          </>
        )}
        <button type="button" onClick={() => navigate("/shop?tab=credits")} className="flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-[11px] font-semibold shrink-0" style={{ background: "#242426", color: "#e4e4e6" }} aria-label={`Sugar Credit balance: ${userCredits}`}>
          <Coins className="h-3.5 w-3.5" /> {userCredits}
        </button>
        {!isLoading && <div className="conversation-header-actions">
          <button type="button" title="Restart conversation" aria-label="Restart conversation" disabled={isPreviewConversation || manageBusy} onClick={() => { setManageError(""); setManageAction("restart"); }}><RotateCcw size={17} /></button>
          <button type="button" title="Delete conversation" aria-label="Delete conversation" disabled={isPreviewConversation || manageBusy} onClick={() => { setManageError(""); setManageAction("delete"); }}><Trash2 size={17} /></button>
        </div>}
      </header>

      {manageAction && <div className="conversation-manage-confirmation"><p>{manageAction === "restart" ? "Restart this conversation? Its messages and connection progress will be reset." : "Delete this conversation and its entire message history?"}</p>{manageError && <p role="alert" className="mt-2">{manageError}</p>}<div className="mt-3 flex justify-end gap-2"><button type="button" onClick={() => setManageAction(null)} disabled={manageBusy}>Cancel</button><button type="button" onClick={() => void runManageAction()} disabled={manageBusy}>{manageBusy ? "Working…" : manageAction === "restart" ? "Restart" : "Delete chat"}</button></div></div>}

      {isPreviewConversation && <p className="mx-4 mt-2 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-center text-[11px] leading-relaxed text-muted-foreground">Preview: replies are disabled.</p>}
      {!isLoading && !conversation && !isPreviewConversation && <p className="mx-4 mt-2 text-center text-[11px] text-muted-foreground">Messaging is not connected in this static preview. The live Mini App uses the authenticated chat service.</p>}

      {/* Messages */}
      <main className="conversation-messages flex-1 min-h-0 overflow-y-auto overscroll-contain px-4 py-4 pb-6 space-y-2">
        {isLoading ? (
          <div className="space-y-4 pt-4">
            {Array(6).fill(0).map((_, i) => (
              <div key={i} className={`flex items-end gap-2 ${i % 2 === 0 ? "flex-row" : "flex-row-reverse"}`}>
                {i % 2 === 0 && <Skeleton className="w-7 h-7 rounded-full bg-white/5 flex-shrink-0" />}
                <Skeleton className="h-10 rounded-2xl bg-white/5" style={{ width: `${40 + Math.random() * 35}%` }} />
              </div>
            ))}
          </div>
        ) : messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-40 gap-3 text-muted-foreground">
            <MessageSquare className="w-10 h-10 opacity-30" />
            <p className="text-sm">{t("conversations.no_conversations")}</p>
          </div>
        ) : (
          <AnimatePresence initial={false}>
            {messages.map((msg, i) => (
              <div key={msg.id}>
                {shouldShowTimestamp(i) && (
                  <div className="py-2"><MessageTimestamp createdAt={msg.createdAt} /></div>
                )}
                <ChatBubble message={msg} avatarUrl={conversation ? companionPortraitUrl(conversation.companion.id, conversation.companion.avatarUrl) : ""} />
              </div>
            ))}
          </AnimatePresence>
        )}
        <div ref={messagesEndRef} />
      </main>

      {/* Footer — gifts + continue */}
      <div className="conversation-footer fixed bottom-0 left-0 right-0 max-w-md mx-auto px-4 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))] space-y-3"
        style={{ background: "#000", borderTop: "1px solid #303033" }}>

        <button
          type="button"
          aria-expanded={chatMenuOpen}
          aria-controls="chat-quick-menu"
          onClick={() => setChatMenuOpen((open) => !open)}
          className="flex h-10 w-full items-center justify-center gap-2 rounded-xl text-xs font-semibold"
          style={{ background: "#242426", color: "#e4e4e6", border: "1px solid #303033" }}
        >
          <Menu className="h-4 w-4" />
          {chatMenuOpen ? "Close chat menu" : "Chat menu"}
          <ChevronUp className={`h-3.5 w-3.5 transition-transform ${chatMenuOpen ? "rotate-180" : ""}`} />
        </button>
        {chatMenuOpen && <div id="chat-quick-menu" className="space-y-3">
          {!isLoading && conversation && !isPreviewConversation && (
            <GiftPanel companionId={companionId} userCredits={userCredits} onGiftSent={handleGiftSent} />
          )}
          <div className="flex gap-2">
            <button
              onClick={() => { haptic("medium"); navigate(`/tarot/${companionId}`); }}
              className="flex items-center gap-1.5 px-3 h-11 rounded-2xl font-semibold text-sm shrink-0"
              style={{ background: "#242426", border: "0", color: "#c9c9cd", boxShadow: "none" }}
            >
              <ImageIcon className="w-3.5 h-3.5" /> Tarot
            </button>
            <Button onClick={handleContinueInBot} className="morph-press flex-1 h-11 rounded-2xl font-semibold text-sm gap-2" style={{ background: "#e4e4e6", color: "#111", border: "0", boxShadow: "none" }}>
              <ExternalLink className="w-4 h-4" /> Continue in Telegram
            </Button>
          </div>
          {lowBalanceHint && userCredits > 0 && <div className="rounded-xl border border-white/10 bg-white/[0.045] px-3 py-2 text-[10px] leading-relaxed text-muted-foreground">You have {userCredits} credits left ({dailyCredits} daily). <button type="button" onClick={() => navigate("/shop?tab=credits")} className="underline underline-offset-2 text-[#e4e4e6]">Top up</button></div>}
          {shopSuggestion && <div className="rounded-2xl border border-white/10 bg-white/[0.045] p-3 flex items-center gap-3">
            <div className="min-w-0 flex-1"><p className="text-[10px] uppercase tracking-wider text-muted-foreground">A little something from the boutique</p><p className="text-xs font-semibold mt-1">{shopSuggestion.itemName}</p><p className="text-[10px] text-muted-foreground mt-0.5">{shopSuggestion.reason}</p></div>
            <button type="button" onClick={() => navigate(`/shop?item=${shopSuggestion.itemId}`)} className="shrink-0 rounded-xl px-3 py-2 text-[10px] font-semibold" style={{ background: "#e4e4e6", color: "#111" }}>Explore</button>
            <button type="button" onClick={() => setShopSuggestion(null)} aria-label="Dismiss shop suggestion" className="text-muted-foreground"><X size={14}/></button>
          </div>}
        </div>}
        {/* Native Mini App composer — uses the same authenticated AI text worker as Telegram. */}
        <p className="text-[10px] leading-relaxed text-muted-foreground/55 text-center">Adult-only conversations. Sexual content involving anyone under 18 or an age-ambiguous character is not allowed.</p>
        {(!isLoading || isPreviewConversation) && (conversation || !isPreviewConversation) && (
          <form onSubmit={handleSendMessage} className="flex items-center gap-2">
            <button type="button" onClick={() => { setImageError(""); setImageSheetOpen(true); }} disabled={isPreviewConversation || sendingMessage || imageGenerating}
              aria-label={`Generate image for ${imageCost} credits`} title={`Generate image · ${imageCost} credits`}
              className="h-12 w-14 shrink-0 rounded-2xl flex flex-col items-center justify-center gap-1 disabled:opacity-40"
              style={{ background: "#242426", color: "#e4e4e6", border: "1px solid #303033" }}>
              <ImagePlus className="h-4 w-4" /><span className="text-[9px] leading-none">Image</span>
            </button>
            <textarea
              value={draftMessage}
              onChange={(event) => setDraftMessage(event.target.value)}
              placeholder={isPreviewConversation ? "Preview — replies disabled" : "Write a message…"}
              aria-label="Write a message"
              autoComplete="off"
              enterKeyHint="enter"
              maxLength={1000}
              rows={Math.min(4, 1 + (draftMessage.match(/\n/g)?.length ?? 0))}
              disabled={sendingMessage || isPreviewConversation}
              className="min-h-12 max-h-24 min-w-0 flex-1 resize-none rounded-2xl px-4 py-3 text-sm leading-6"
              style={{ background: "#171719", border: "1px solid #303033", color: "#f5f5f7", outline: "none", overflowY: "auto" }}
            />
            <Button
              type="submit"
              aria-label="Send message"
              title="Send message"
              disabled={isPreviewConversation || sendingMessage || !draftMessage.trim()}
              className="h-12 w-12 shrink-0 rounded-2xl p-0"
              style={{ background: "#e4e4e6", color: "#111", border: "0", boxShadow: "none", opacity: isPreviewConversation || sendingMessage || !draftMessage.trim() ? 0.45 : 1 }}
            >
              <Send className="h-4 w-4" />
            </Button>
          </form>
        )}
        {sendingMessage && <p className="text-[11px] text-muted-foreground text-center" aria-live="polite">Vivienne is typing…</p>}
        {sendError && <p role="alert" aria-live="assertive" className="mx-1 rounded-xl border border-white/10 bg-white/[0.045] px-3 py-2 text-[11px] leading-relaxed text-[#e4e4e6] text-center">{sendError}</p>}

        {messages.length > 0 && (
          <p className="text-[10px] text-muted-foreground/40 text-center -mt-1">
            {messages.length} messages · showing last 50
          </p>
        )}
      </div>
    </div>
    </AppLayout>
  );
}
