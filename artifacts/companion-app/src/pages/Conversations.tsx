import { useListConversations, getListConversationsQueryKey } from "@workspace/api-client-react";
import { AppLayout } from "@/components/layout/AppLayout";
import { motion } from "framer-motion";
import { Skeleton } from "@/components/ui/skeleton";
import { Heart, MessageSquare, ChevronRight } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { useLocation } from "wouter";
import { useTelegram } from "@/context/TelegramContext";
import { companionPortraitUrl } from "@/lib/artwork";

export default function Conversations() {
  const { haptic } = useTelegram();
  const [, navigate] = useLocation();
  const { data, isLoading } = useListConversations({ query: { queryKey: getListConversationsQueryKey() } });
  const conversations = Array.isArray(data) ? data.filter((conversation) => conversation.companionId === "vivienne-sterling") : [];
  const openConversation = () => { haptic("light"); navigate("/conversations/vivienne-sterling"); };

  return (
    <AppLayout>
      <main className="page-conversations p-4 pt-4 space-y-4">
        <div className="conversations-context"><span className="conversations-context-mark"><MessageSquare size={16} /></span><span>Your conversation</span></div>
        {isLoading ? (
          <div className="conversation-list-skeleton"><Skeleton className="h-[88px] w-full rounded-xl bg-white/5" /></div>
        ) : conversations.length === 0 ? (
          <div className="conversation-empty">
            <MessageSquare size={24} strokeWidth={1.5} />
            <p>No conversation yet</p>
            <button type="button" className="app-primary-action" onClick={openConversation}>Start with Vivienne</button>
          </div>
        ) : (
          conversations.map((conversation, index) => (
            <motion.button key={conversation.id} type="button" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: .18, delay: index * .025 }} className="conversation-row" onClick={openConversation}>
              <img src={companionPortraitUrl("vivienne-sterling", conversation.companion.avatarUrl)} alt="" />
              <span className="conversation-row-copy">
                <span className="conversation-row-name">Vivienne Sterling <small>Age 40</small></span>
                <span className="conversation-row-message">{conversation.lastMessage || conversation.companion.greetingText}</span>
                <span className="conversation-row-meta">{formatDistanceToNow(new Date(conversation.updatedAt), { addSuffix: true })} · {conversation.affinity} connection</span>
              </span>
              <ChevronRight size={17} />
            </motion.button>
          ))
        )}
      </main>
    </AppLayout>
  );
}
