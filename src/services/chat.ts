import { isSupabaseConfigured } from '../config';
import { ChatMessage, Conversation, PostSnapshotRef } from '../types';
import {
  clearDemoUnread,
  ensureDemoConversation,
  getDemoInbox,
  getDemoMessages,
  sendDemoMessage,
  subscribeDemoStore,
} from './demoStore';
import { getSupabaseClient } from './supabase';

export function getConversationId(uidA: string, uidB: string): string {
  return [uidA, uidB].sort().join('_');
}

function rowToConversation(row: Record<string, unknown>): Conversation {
  const participantsRaw = Array.isArray(row.participants)
    ? row.participants.map(String)
    : ['', ''];
  const lastMessageAtRaw = row.last_message_at
    ? new Date(String(row.last_message_at)).getTime()
    : 0;
  const unreadRaw = (row.unread ?? {}) as Record<string, unknown>;
  const unread: Record<string, number> = {};
  for (const [k, v] of Object.entries(unreadRaw)) {
    unread[k] = Number(v ?? 0);
  }
  return {
    id: String(row.id ?? ''),
    participants: [
      participantsRaw[0] ?? '',
      participantsRaw[1] ?? '',
    ] as [string, string],
    participantNames: (row.participant_names ?? {}) as Record<string, string>,
    lastMessage: String(row.last_message ?? ''),
    lastMessageAt: Number.isFinite(lastMessageAtRaw) ? lastMessageAtRaw : 0,
    unread,
    postRef: (row.post_ref as PostSnapshotRef | null) ?? undefined,
  };
}

function rowToMessage(row: Record<string, unknown>): ChatMessage {
  const createdAtRaw = row.created_at
    ? new Date(String(row.created_at)).getTime()
    : Date.now();
  return {
    id: String(row.id ?? ''),
    text: String(row.text ?? ''),
    senderUid: String(row.sender_uid ?? ''),
    createdAt: Number.isFinite(createdAtRaw) ? createdAtRaw : Date.now(),
    postId: row.post_id ? String(row.post_id) : undefined,
  };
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

  if (!isSupabaseConfigured()) {
    return ensureDemoConversation({
      currentUid,
      currentUsername,
      otherUid,
      otherUsername,
      postRef,
    });
  }

  const supabase = getSupabaseClient();
  const convId = getConversationId(currentUid, otherUid);
  const { data: existing } = await supabase
    .from('conversations')
    .select('id, participant_names')
    .eq('id', convId)
    .maybeSingle();

  const sortedParticipants = [currentUid, otherUid].sort() as [string, string];

  if (!existing) {
    await supabase.from('conversations').insert({
      id: convId,
      participants: sortedParticipants,
      participant_names: {
        [currentUid]: currentUsername,
        [otherUid]: otherUsername,
      },
      last_message: '',
      unread: {
        [currentUid]: 0,
        [otherUid]: 0,
      },
      ...(postRef ? { post_ref: postRef } : {}),
    });
  } else {
    const mergedNames = {
      ...((existing.participant_names as Record<string, string>) ?? {}),
      [currentUid]: currentUsername,
      [otherUid]: otherUsername,
    };
    const updatePayload: Record<string, unknown> = {
      participant_names: mergedNames,
    };
    if (postRef) {
      updatePayload.post_ref = postRef;
    }
    await supabase
      .from('conversations')
      .update(updatePayload)
      .eq('id', convId);
  }

  return convId;
}

export function subscribeToInbox(params: {
  uid: string;
  onUpdate: (conversations: Conversation[], totalUnread: number) => void;
  onError: (message: string) => void;
}): () => void {
  const { uid, onUpdate, onError } = params;
  if (!isSupabaseConfigured()) {
    const emit = () => {
      const { conversations, totalUnread } = getDemoInbox(uid);
      onUpdate(conversations, totalUnread);
    };
    emit();
    return subscribeDemoStore(emit);
  }

  const supabase = getSupabaseClient();
  let active = true;

  const fetchInbox = async () => {
    const { data, error } = await supabase
      .from('conversations')
      .select(
        'id, participants, participant_names, last_message, last_message_at, unread, post_ref'
      )
      .contains('participants', [uid])
      .order('last_message_at', { ascending: false });

    if (!active) return;
    if (error) {
      onError('Unable to load your messages right now.');
      return;
    }

    let totalUnread = 0;
    const items = (data ?? []).map((row) => {
      const conv = rowToConversation(row as Record<string, unknown>);
      totalUnread += Number(conv.unread[uid] ?? 0);
      return conv;
    });
    onUpdate(items, totalUnread);
  };

  void fetchInbox();

  const channel = supabase
    .channel(`inbox-${uid}-${Math.random().toString(36).slice(2, 8)}`)
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'conversations' },
      () => {
        void fetchInbox();
      }
    )
    .subscribe();

  return () => {
    active = false;
    void supabase.removeChannel(channel);
  };
}

export function subscribeToMessages(params: {
  conversationId: string;
  onUpdate: (messages: ChatMessage[]) => void;
  onError: (message: string) => void;
}): () => void {
  const { conversationId, onUpdate, onError } = params;
  if (!isSupabaseConfigured()) {
    const emit = () => onUpdate(getDemoMessages(conversationId));
    emit();
    return subscribeDemoStore(emit);
  }

  const supabase = getSupabaseClient();
  let active = true;

  const fetchMessages = async () => {
    const { data, error } = await supabase
      .from('messages')
      .select('id, text, sender_uid, post_id, created_at')
      .eq('conversation_id', conversationId)
      .order('created_at', { ascending: true });

    if (!active) return;
    if (error) {
      onError('Unable to load chat messages.');
      return;
    }

    const items = (data ?? []).map((row) =>
      rowToMessage(row as Record<string, unknown>)
    );
    onUpdate(items);
  };

  void fetchMessages();

  const channel = supabase
    .channel(`messages-${conversationId}-${Math.random().toString(36).slice(2, 8)}`)
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'messages',
        filter: `conversation_id=eq.${conversationId}`,
      },
      () => {
        void fetchMessages();
      }
    )
    .subscribe();

  return () => {
    active = false;
    void supabase.removeChannel(channel);
  };
}

export async function clearUnreadCount(
  conversationId: string,
  uid: string
): Promise<void> {
  if (!isSupabaseConfigured()) {
    clearDemoUnread(conversationId, uid);
    return;
  }

  const supabase = getSupabaseClient();
  await supabase.rpc('clear_conversation_unread', {
    p_conversation_id: conversationId,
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

  if (!isSupabaseConfigured()) {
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

  const convId = getConversationId(params.senderUid, params.otherUid);
  const supabase = getSupabaseClient();
  const { error } = await supabase.rpc('send_chat_message', {
    p_conversation_id: convId,
    p_other_uid: params.otherUid,
    p_sender_username: params.senderUsername,
    p_other_username: params.otherUsername,
    p_text: trimmed,
    p_post_ref: params.postRef ?? null,
  });

  if (error) {
    throw new Error(error.message || 'Unable to send message right now.');
  }
}
