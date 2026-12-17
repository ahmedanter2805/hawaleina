import { ArrowLeft, MessageCircle, Send } from 'lucide-react';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { Card } from '../components/Card';
import { ChatBubble } from '../components/ChatBubble';
import { EmptyState } from '../components/EmptyState';
import { Loading } from '../components/Loading';
import { PostPreviewBanner } from '../components/PostPreviewBanner';
import { useAuth } from '../context/AuthContext';
import {
  clearUnreadCount,
  ensureConversation,
  getConversationId,
  sendMessage,
  subscribeToMessages,
} from '../services/chat';
import { ChatMessage, ChatRouteState } from '../types';

export function Chat() {
  const navigate = useNavigate();
  const { otherUid: paramUid } = useParams();
  const location = useLocation();
  const state = (location.state ?? {}) as Partial<ChatRouteState>;
  const { user } = useAuth();

  const otherUid = state.otherUid ?? paramUid ?? '';
  const otherUsername = state.otherUsername ?? 'campus_user';
  const postRef = state.postRef;

  const conversationId = useMemo(() => {
    if (state.conversationId) return state.conversationId;
    if (!user?.uid || !otherUid) return '';
    return getConversationId(user.uid, otherUid);
  }, [otherUid, state.conversationId, user?.uid]);

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  const currentUid = user?.uid ?? '';
  const currentUsername = user?.username ?? '';

  useEffect(() => {
    if (!currentUid || !conversationId || !otherUid) {
      setLoading(false);
      return;
    }

    let unsubscribe: (() => void) | undefined;
    let active = true;

    const setup = async () => {
      try {
        await ensureConversation({
          currentUid,
          currentUsername,
          otherUid,
          otherUsername,
          postRef,
        });
        await clearUnreadCount(conversationId, currentUid);

        if (!active) return;
        unsubscribe = subscribeToMessages({
          conversationId,
          onUpdate: (items) => {
            setMessages(items);
            setLoading(false);
            void clearUnreadCount(conversationId, currentUid);
          },
          onError: () => setLoading(false),
        });
      } catch {
        setLoading(false);
      }
    };

    void setup();

    return () => {
      active = false;
      unsubscribe?.();
    };
  }, [conversationId, currentUid, currentUsername, otherUid, otherUsername, postRef]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text || !user || !otherUid || sending) return;

    setDraft('');
    try {
      setSending(true);
      await sendMessage({
        conversationId,
        senderUid: user.uid,
        senderUsername: user.username,
        otherUid,
        otherUsername,
        text,
        postRef,
      });
    } catch (err) {
      setDraft(text);
      window.alert(
        err instanceof Error ? err.message : 'Could not send message.'
      );
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto flex flex-col gap-4 h-[calc(100dvh-130px)] min-h-[480px]">
      {/* Chat Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            aria-label="Go back"
            className="w-10 h-10 rounded-full bg-white border border-[#E3D3BC] text-[#4A3426] hover:bg-[#EFE2CC] inline-flex items-center justify-center cursor-pointer"
          >
            <ArrowLeft size={18} />
          </button>
          <div>
            <h1 className="m-0 text-xl font-extrabold text-[#4A3426]">
              @{otherUsername}
            </h1>
            <p className="m-0 text-xs text-[#6B5B4B]">Direct message</p>
          </div>
        </div>
      </div>

      {postRef ? <PostPreviewBanner postRef={postRef} /> : null}

      {/* Messages Container */}
      <Card padded={false} className="flex-1 flex flex-col min-h-0 overflow-hidden">
        <div className="flex-1 overflow-y-auto p-4 sm:p-5">
          {loading ? (
            <Loading message="Loading messages..." />
          ) : messages.length === 0 ? (
            <EmptyState
              icon={<MessageCircle size={30} />}
              title={`Say hello to @${otherUsername}`}
              subtitle={
                postRef
                  ? 'Ask about the item shown above.'
                  : 'Start your conversation below.'
              }
            />
          ) : (
            <div>
              {messages.map((msg) => (
                <ChatBubble
                  key={msg.id}
                  message={msg}
                  isMine={msg.senderUid === user?.uid}
                />
              ))}
              <div ref={bottomRef} />
            </div>
          )}
        </div>

        <form
          onSubmit={handleSend}
          className="flex items-center gap-2.5 p-3 sm:p-4 bg-[#FAF5EA] border-t border-[#E3D3BC]"
        >
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Type a message..."
            maxLength={600}
            className="flex-1 min-h-[46px] rounded-full bg-white border border-[#E3D3BC] focus:border-[#8B5E3C] px-4 outline-none text-[15px] text-[#2E2118]"
          />
          <button
            type="submit"
            disabled={!draft.trim() || sending}
            aria-label="Send message"
            className="w-12 h-12 rounded-full bg-[#8B5E3C] hover:bg-[#744D30] text-white inline-flex items-center justify-center flex-shrink-0 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed transition-colors"
          >
            <Send size={18} />
          </button>
        </form>
      </Card>
    </div>
  );
}
