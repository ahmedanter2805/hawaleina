import {
  addDoc,
  collection,
  doc,
  getDoc,
  increment,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { isFirebaseConfigured } from '../config';
import { ChatMessage, Conversation, PostSnapshotRef } from '../types';
import {
  clearDemoUnread,
  ensureDemoConversation,
  getDemoInbox,
  getDemoMessages,
  sendDemoMessage,
  subscribeDemoStore,
} from './demoStore';
import { getFirebaseDb } from './firebase';

export function getConversationId(uidA: string, uidB: string): string {
  return [uidA, uidB].sort().join('_');
}

export async function ensureConversation(params: {
  currentUid: string;
  currentUsername: string;
  otherUid: string;
  otherUsername: string;
  postRef?: PostSnapshotRef;
}): Promise<string> {
  const { currentUid, currentUsername, otherUid, otherUsername, postRef } = params;
  if (currentUid === otherUid) {
    throw new Error('You cannot start a chat with yourself.');
  }

  if (!isFirebaseConfigured()) {
    return ensureDemoConversation({
      currentUid,
      currentUsername,
      otherUid,
      otherUsername,
      postRef,
    });
  }

  const db = getFirebaseDb();
  const convId = getConversationId(currentUid, otherUid);
  const convRef = doc(db, 'conversations', convId);
  const snap = await getDoc(convRef);

  const sortedParticipants = [currentUid, otherUid].sort() as [string, string];

  if (!snap.exists()) {
    await setDoc(convRef, {
      participants: sortedParticipants,
      participantNames: {
        [currentUid]: currentUsername,
        [otherUid]: otherUsername,
      },
      lastMessage: '',
      lastMessageAt: Date.now(),
      unread: {
        [currentUid]: 0,
        [otherUid]: 0,
      },
      ...(postRef ? { postRef } : {}),
    });
  } else {
    const updates: Record<string, string | PostSnapshotRef> = {
      [`participantNames.${currentUid}`]: currentUsername,
      [`participantNames.${otherUid}`]: otherUsername,
    };
    if (postRef) {
      updates.postRef = postRef;
    }
    await updateDoc(convRef, updates);
  }

  return convId;
}

export function subscribeToInbox(params: {
  uid: string;
  onUpdate: (conversations: Conversation[], totalUnread: number) => void;
  onError: (message: string) => void;
}): () => void {
  const { uid, onUpdate, onError } = params;
  if (!isFirebaseConfigured()) {
    const emit = () => {
      const { conversations, totalUnread } = getDemoInbox(uid);
      onUpdate(conversations, totalUnread);
    };
    emit();
    return subscribeDemoStore(emit);
  }
  const db = getFirebaseDb();
  const q = query(
    collection(db, 'conversations'),
    where('participants', 'array-contains', uid),
    orderBy('lastMessageAt', 'desc')
  );

  return onSnapshot(
    q,
    (snapshot) => {
      let totalUnread = 0;
      const items: Conversation[] = snapshot.docs.map((d) => {
        const data = d.data();
        const unreadMap = (data.unread ?? {}) as Record<string, number>;
        const mineUnread = Number(unreadMap[uid] ?? 0);
        totalUnread += mineUnread;

        return {
          id: d.id,
          participants: (data.participants ?? ['', '']) as [string, string],
          participantNames: (data.participantNames ?? {}) as Record<string, string>,
          lastMessage: String(data.lastMessage ?? ''),
          lastMessageAt: Number(data.lastMessageAt ?? 0),
          unread: unreadMap,
          postRef: data.postRef as PostSnapshotRef | undefined,
        };
      });
      onUpdate(items, totalUnread);
    },
    () => {
      onError('Unable to load your messages right now.');
    }
  );
}

export function subscribeToMessages(params: {
  conversationId: string;
  onUpdate: (messages: ChatMessage[]) => void;
  onError: (message: string) => void;
}): () => void {
  const { conversationId, onUpdate, onError } = params;
  if (!isFirebaseConfigured()) {
    const emit = () => onUpdate(getDemoMessages(conversationId));
    emit();
    return subscribeDemoStore(emit);
  }
  const db = getFirebaseDb();
  const q = query(
    collection(db, 'conversations', conversationId, 'messages'),
    orderBy('createdAt', 'asc')
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const messages: ChatMessage[] = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          text: String(data.text ?? ''),
          senderUid: String(data.senderUid ?? ''),
          createdAt: Number(data.createdAt ?? Date.now()),
          postId: data.postId ? String(data.postId) : undefined,
        };
      });
      onUpdate(messages);
    },
    () => {
      onError('Unable to load chat messages.');
    }
  );
}

export async function clearUnreadCount(
  conversationId: string,
  uid: string
): Promise<void> {
  if (!isFirebaseConfigured()) {
    clearDemoUnread(conversationId, uid);
    return;
  }
  const db = getFirebaseDb();
  const convRef = doc(db, 'conversations', conversationId);
  const snap = await getDoc(convRef);
  if (!snap.exists()) return;
  await updateDoc(convRef, {
    [`unread.${uid}`]: 0,
  });
}

export async function sendMessage(params: {
  conversationId: string;
  senderUid: string;
  senderUsername: string;
  otherUid: string;
  otherUsername: string;
  text: string;
  postRef?: PostSnapshotRef;
}): Promise<void> {
  const trimmed = params.text.trim();
  if (!trimmed) return;

  if (!isFirebaseConfigured()) {
    sendDemoMessage({
      senderUid: params.senderUid,
      senderUsername: params.senderUsername,
      otherUid: params.otherUid,
      otherUsername: params.otherUsername,
      text: trimmed,
      postRef: params.postRef,
    });
    return;
  }

  const convId = await ensureConversation({
    currentUid: params.senderUid,
    currentUsername: params.senderUsername,
    otherUid: params.otherUid,
    otherUsername: params.otherUsername,
    postRef: params.postRef,
  });

  const db = getFirebaseDb();
  const now = Date.now();

  await addDoc(collection(db, 'conversations', convId, 'messages'), {
    text: trimmed,
    senderUid: params.senderUid,
    createdAt: now,
    ...(params.postRef?.postId ? { postId: params.postRef.postId } : {}),
  });

  await updateDoc(doc(db, 'conversations', convId), {
    lastMessage: trimmed,
    lastMessageAt: now,
    [`unread.${params.senderUid}`]: 0,
    [`unread.${params.otherUid}`]: increment(1),
  });
}
