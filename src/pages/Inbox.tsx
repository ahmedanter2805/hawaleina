import { ArrowLeft, CloudOff, MessageSquare } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card } from '../components/Card';
import { EmptyState } from '../components/EmptyState';
import { Loading } from '../components/Loading';
import { useAuth } from '../context/AuthContext';
import { subscribeToInbox } from '../services/chat';
import { Conversation } from '../types';
import { formatRelativeTime, getInitials } from '../utils/format';

export function Inbox() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user?.uid) {
      setLoading(false);
      return;
    }

    const unsubscribe = subscribeToInbox({
      uid: user.uid,
      onUpdate: (items) => {
        setConversations(items);
        setLoading(false);
      },
      onError: (msg) => {
        setError(msg);
        setLoading(false);
      },
    });

    return () => unsubscribe();
  }, [user?.uid]);

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <button
          type="button"
          onClick={() => navigate('/lost-found')}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#6B5B4B] hover:text-[#4A3426] bg-transparent border-none p-0 mb-3 cursor-pointer"
        >
          <ArrowLeft size={16} />
          Back to Lost &amp; Found
        </button>
        <h1 className="m-0 text-2xl sm:text-3xl font-extrabold text-[#4A3426]">
          Messages
        </h1>
        <p className="m-0 mt-1 text-sm text-[#6B5B4B]">
          Direct one-to-one conversations with campus members.
        </p>
      </div>

      {loading ? (
        <Loading message="Loading conversations..." />
      ) : error ? (
        <Card>
          <EmptyState
            icon={<CloudOff size={30} />}
            title="Could not load inbox"
            subtitle={error}
          />
        </Card>
      ) : conversations.length === 0 ? (
        <Card>
          <EmptyState
            icon={<MessageSquare size={30} />}
            title="No messages yet"
            subtitle="Click Message on any Lost or Found post to start a conversation."
            actionLabel="Browse Lost & Found"
            onAction={() => navigate('/lost-found')}
          />
        </Card>
      ) : (
        <div className="space-y-3">
          {conversations.map((item) => {
            const myUid = user?.uid ?? '';
            const otherUid =
              item.participants.find((id) => id !== myUid) ??
              item.participants[0];
            const otherUsername =
              item.participantNames[otherUid] ?? 'campus_user';
            const unreadCount = Number(item.unread[myUid] ?? 0);

            return (
              <button
                key={item.id}
                type="button"
                onClick={() =>
                  navigate(`/chat/${otherUid}`, {
                    state: {
                      conversationId: item.id,
                      otherUid,
                      otherUsername,
                      postRef: item.postRef,
                    },
                  })
                }
                className="w-full text-left bg-transparent border-none p-0 cursor-pointer group"
              >
                <Card className="p-4 flex items-center gap-3.5 transition-all group-hover:border-[#8B5E3C] group-hover:shadow-md">
                  <span className="w-12 h-12 rounded-full bg-[#EFE2CC] border border-[#E3D3BC] text-[#4A3426] font-extrabold text-sm inline-flex items-center justify-center flex-shrink-0">
                    {getInitials(otherUsername)}
                  </span>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-base font-bold text-[#4A3426]">
                        @{otherUsername}
                      </span>
                      <span className="text-xs text-[#6B5B4B]">
                        {item.lastMessageAt
                          ? formatRelativeTime(item.lastMessageAt)
                          : ''}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-sm truncate ${
                          unreadCount > 0
                            ? 'text-[#2E2118] font-bold'
                            : 'text-[#6B5B4B]'
                        }`}
                      >
                        {item.lastMessage || 'Tap to start messaging'}
                      </span>
                      {unreadCount > 0 ? (
                        <span className="min-w-[22px] h-5.5 px-1.5 rounded-full bg-[#C0703A] text-white text-xs font-extrabold inline-flex items-center justify-center flex-shrink-0">
                          {unreadCount > 99 ? '99+' : unreadCount}
                        </span>
                      ) : null}
                    </div>
                  </div>
                </Card>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
