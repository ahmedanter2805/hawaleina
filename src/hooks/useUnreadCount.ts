import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { subscribeToInbox } from '../services/chat';

/** Subscribes to the current user's total unread message count. */
export function useUnreadCount(): number {
  const { user } = useAuth();
  const [totalUnread, setTotalUnread] = useState(0);

  useEffect(() => {
    if (!user?.uid) {
      setTotalUnread(0);
      return;
    }

    const unsubscribe = subscribeToInbox({
      uid: user.uid,
      onUpdate: (_conversations, unreadCount) => setTotalUnread(unreadCount),
      onError: () => {},
    });

    return () => unsubscribe();
  }, [user?.uid]);

  return totalUnread;
}
