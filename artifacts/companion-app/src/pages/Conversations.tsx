import { useListConversations, getListConversationsQueryKey } from "@workspace/api-client-react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Skeleton } from "@/components/ui/skeleton";
import { MessageSquare, MessageCircle, Trash2, X } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { useLocation } from "wouter";
import { useTelegram } from "@/context/TelegramContext";
import { companionPortraitUrl } from "@/lib/artwork";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

const ACTIVE_COMPANION_ID = "vivienne-sterling";

export default function Conversations() {
  const { haptic } = useTelegram();
  const [, navigate] = useLocation();
  const queryClient = useQueryClient();
  const { data, isLoading } = useListConversations({ query: { queryKey: getListConversationsQueryKey() } });
  const conversations = Array.isArray(data) ? data.filter((item) => item.companionId === ACTIVE_COMPANION_ID) : [];
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const openConversation = () => { haptic("light"); navigate(`/conversations/${ACTIVE_COMPANION_ID}`); };
  const conversation = conversations[0];
  const previewText = conversation?.lastMessage || conversation?.companion.greetingText || "Start a new conversation with Vivienne";
  const updatedLabel = conversation?.updatedAt ? formatDistanceToNow(new Date(conversation.updatedAt), { addSuffix: true }) : "Not started yet";

  const deleteConversation = async () => {
    setDeleting(true); setDeleteError("");
    try {
      const response = await fetch(`${import.meta.env.BASE_URL}api/conversations/${ACTIVE_COMPANION_ID}`, { method: "DELETE" });
      if (!response.ok) throw new Error("The conversation could not be deleted. Please try again.");
      await queryClient.invalidateQueries({ queryKey: getListConversationsQueryKey() });
      setConfirmDelete(false);
    } catch (error) { setDeleteError(error instanceof Error ? error.message : "The conversation could not be deleted."); }
    finally { setDeleting(false); }
  };

  return (
    <AppLayout>
      <main className="page-conversations px-4 pt-5 pb-8">
        <div className="mb-4 flex items-center gap-2 text-sm text-white/70"><MessageSquare size={16} strokeWidth={1.6} /><h1 className="font-medium">Your conversation</h1></div>
        {isLoading ? <div className="conversation-card-grid"><Skeleton className="aspect-[0.78] rounded-xl bg-white/5" /></div> : (
          <div className="conversation-card-grid">
            <article className="conversation-card">
              <button type="button" className="conversation-card__open" onClick={openConversation} aria-label="Revisit conversation with Vivienne Sterling">
                <img className="conversation-card__image" src={companionPortraitUrl(ACTIVE_COMPANION_ID)} alt="Vivienne Sterling" />
                <span className="conversation-card__copy"><span className="conversation-card__name">Vivienne Sterling</span><span className="conversation-card__age">Age 40 · {updatedLabel}</span><span className="conversation-card__message">{previewText}</span></span>
              </button>
              {conversation ? <div className="conversation-card__actions"><button type="button" onClick={openConversation}><MessageCircle size={13} className="mr-1.5 inline" /> Revisit</button><button type="button" className="conversation-card__delete" aria-label="Delete conversation" onClick={() => { setConfirmDelete(true); setDeleteError(""); }}><Trash2 size={15} /></button></div> : <div className="conversation-card__actions"><button type="button" onClick={openConversation}><MessageCircle size={13} className="mr-1.5 inline" /> Start conversation</button></div>}
              {confirmDelete && <div className="conversation-card__confirm"><p>Delete this conversation and its message history?</p>{deleteError && <p role="alert" className="mt-1 text-white/80">{deleteError}</p>}<div className="mt-2 flex gap-2"><button type="button" onClick={() => setConfirmDelete(false)} disabled={deleting}><X size={12} className="mr-1 inline" /> Cancel</button><button type="button" onClick={() => void deleteConversation()} disabled={deleting}>{deleting ? "Deleting…" : "Delete"}</button></div></div>}
            </article>
          </div>
        )}
      </main>
    </AppLayout>
  );
}
