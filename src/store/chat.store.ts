import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import type {
  Conversation,
  ConversationParticipant,
  ConversationRole,
  Message,
  PresenceMap,
} from '@/lib/chat/chat.types';

interface MessagesSlice {
  items: Message[];
  nextCursor: string | null;
  loading: boolean;
}

const DEFAULT_MESSAGES_SLICE: MessagesSlice = { items: [], nextCursor: null, loading: false };

interface ChatStore {
  // ── Conversations ──────────────────────────────────────
  conversations: Conversation[];
  activeConversationId: string | null;
  setConversations: (list: Conversation[]) => void;
  upsertConversation: (conv: Conversation) => void;
  removeConversation: (id: string) => void;
  addParticipant: (convId: string, p: ConversationParticipant) => void;
  removeParticipant: (convId: string, userId: string) => void;
  updateParticipantRole: (convId: string, userId: string, role: string) => void;
  setActiveConversationId: (id: string | null) => void;

  // ── Messages ───────────────────────────────────────────
  messagesByConvId: Record<string, MessagesSlice>;
  initMessages: (convId: string, items: Message[], cursor: string | null) => void;
  prependMessages: (convId: string, items: Message[], cursor: string | null) => void;
  appendMessage: (convId: string, msg: Message) => void;
  updateMessage: (convId: string, msg: Message) => void;
  softDeleteMessage: (convId: string, messageId: string) => void;
  softDeleteMessageById: (messageId: string) => void;
  setMessagesLoading: (convId: string, loading: boolean) => void;

  // ── Presence ───────────────────────────────────────────
  onlineUsers: Set<string>;
  hasPresenceSnapshot: boolean;
  setUserOnline: (userId: string) => void;
  setUserOffline: (userId: string) => void;
  resetPresence: () => void;
  setPresenceSnapshot: (presenceMap: PresenceMap) => void;

  // ── UI ─────────────────────────────────────────────────
  errorMessage: string | null;
  setError: (msg: string | null) => void;
  notification: { message: string; severity: 'error' | 'success' | 'info' | 'warning' } | null;
  setNotification: (n: ChatStore['notification']) => void;

  // ── Members panel ──────────────────────────────────────
  membersPanelOpen: boolean;
  toggleMembersPanel: () => void;

  // ── Messages display mode ──────────────────────────────
  messagesDisplayMode: 'right-side' | 'left-side';
  toggleMessagesDisplayMode: () => void;

  // ── Reply ──────────────────────────────────────────────
  replyingTo: Message | null;
  setReplyingTo: (msg: Message | null) => void;

  // ── Reset (call on logout) ─────────────────────────────
  resetChat: () => void;
}

function getInitialMembersPanelOpen(): boolean {
  if (typeof window === 'undefined') return true;
  return localStorage.getItem('membersPanelOpen') !== 'false';
}

function getInitialMessagesDisplayMode(): 'right-side' | 'left-side' {
  if (typeof window === 'undefined') return 'right-side';
  const stored = localStorage.getItem('messagesDisplayMode');
  return stored === 'left-side' ? 'left-side' : 'right-side';
}

export const useChatStore = create<ChatStore>()(
  devtools(
    (set) => ({
      // ── Conversations ──────────────────────────────────────
      conversations: [],
      activeConversationId: null,
      setConversations: (list) => set({ conversations: list }),
      upsertConversation: (conv) =>
        set((s) => {
          const idx = s.conversations.findIndex((c) => c.id === conv.id);
          if (idx === -1) return { conversations: [conv, ...s.conversations] };
          const next = [...s.conversations];
          next[idx] = conv;
          return { conversations: next };
        }),
      removeConversation: (id) =>
        set((s) => ({ conversations: s.conversations.filter((c) => c.id !== id) })),
      addParticipant: (convId, p) =>
        set((s) => ({
          conversations: s.conversations.map((c) =>
            c.id === convId ? { ...c, participants: [...c.participants, p] } : c,
          ),
        })),
      removeParticipant: (convId, userId) =>
        set((s) => ({
          conversations: s.conversations.map((c) =>
            c.id === convId
              ? { ...c, participants: c.participants.filter((p) => p.userId !== userId) }
              : c,
          ),
        })),
      updateParticipantRole: (convId, userId, role) =>
        set((s) => ({
          conversations: s.conversations.map((c) =>
            c.id === convId
              ? {
                  ...c,
                  participants: c.participants.map((p) =>
                    (p.userId === userId || p.user?.id === userId)
                      ? { ...p, role: role as ConversationRole }
                      : p,
                  ),
                }
              : c,
          ),
        })),
      setActiveConversationId: (id) => set({ activeConversationId: id }),

      // ── Messages ───────────────────────────────────────────
      messagesByConvId: {},
      initMessages: (convId, items, cursor) =>
        set((s) => ({
          messagesByConvId: {
            ...s.messagesByConvId,
            [convId]: { items, nextCursor: cursor, loading: false },
          },
        })),
      prependMessages: (convId, items, cursor) =>
        set((s) => {
          const existing = s.messagesByConvId[convId] ?? DEFAULT_MESSAGES_SLICE;
          const existingIds = new Set(existing.items.map((m) => m.id));
          const newItems = items.filter((m) => !existingIds.has(m.id));
          return {
            messagesByConvId: {
              ...s.messagesByConvId,
              [convId]: {
                items: [...newItems, ...existing.items],
                nextCursor: cursor,
                loading: false,
              },
            },
          };
        }),
      appendMessage: (convId, msg) =>
        set((s) => {
          const existing = s.messagesByConvId[convId] ?? DEFAULT_MESSAGES_SLICE;
          if (existing.items.some((m) => m.id === msg.id)) return s;
          return {
            messagesByConvId: {
              ...s.messagesByConvId,
              [convId]: { ...existing, items: [...existing.items, msg] },
            },
          };
        }),
      updateMessage: (convId, msg) =>
        set((s) => {
          const existing = s.messagesByConvId[convId];
          if (!existing) return s;
          return {
            messagesByConvId: {
              ...s.messagesByConvId,
              [convId]: {
                ...existing,
                items: existing.items.map((m) => (m.id === msg.id ? msg : m)),
              },
            },
          };
        }),
      softDeleteMessage: (convId, messageId) =>
        set((s) => {
          const existing = s.messagesByConvId[convId];
          if (!existing) return s;
          return {
            messagesByConvId: {
              ...s.messagesByConvId,
              [convId]: {
                ...existing,
                items: existing.items.map((m) =>
                  m.id === messageId ? { ...m, deletedAt: new Date().toISOString() } : m,
                ),
              },
            },
          };
        }),
      softDeleteMessageById: (messageId) =>
        set((s) => {
          const next: Record<string, MessagesSlice> = {};
          for (const [convId, slice] of Object.entries(s.messagesByConvId)) {
            const idx = slice.items.findIndex((m) => m.id === messageId);
            if (idx !== -1) {
              const items = [...slice.items];
              items[idx] = { ...items[idx], deletedAt: new Date().toISOString() };
              next[convId] = { ...slice, items };
            } else {
              next[convId] = slice;
            }
          }
          return { messagesByConvId: next };
        }),
      setMessagesLoading: (convId, loading) =>
        set((s) => ({
          messagesByConvId: {
            ...s.messagesByConvId,
            [convId]: { ...(s.messagesByConvId[convId] ?? { items: [], nextCursor: null }), loading },
          },
        })),

      // ── Presence ───────────────────────────────────────────
      onlineUsers: new Set(),
      hasPresenceSnapshot: false,
      setUserOnline: (userId) =>
        set((s) => {
          const next = new Set(s.onlineUsers);
          next.add(userId);
          return { onlineUsers: next };
        }),
      setUserOffline: (userId) =>
        set((s) => {
          const next = new Set(s.onlineUsers);
          next.delete(userId);
          return { onlineUsers: next };
        }),
      resetPresence: () => set({ onlineUsers: new Set(), hasPresenceSnapshot: false }),
      setPresenceSnapshot: (presenceMap) =>
        set(() => {
          const next = new Set<string>();
          for (const [userId, entry] of Object.entries(presenceMap)) {
            if (entry.isOnline) next.add(userId);
          }
          return { onlineUsers: next, hasPresenceSnapshot: true };
        }),

      // ── UI ─────────────────────────────────────────────────
      errorMessage: null,
      setError: (msg) => set({ errorMessage: msg, notification: msg ? { message: msg, severity: 'error' } : null }, false, 'setError'),
      notification: null,
      setNotification: (n) => set({ notification: n }, false, 'setNotification'),

      // ── Members panel ──────────────────────────────────────
      membersPanelOpen: getInitialMembersPanelOpen(),
      toggleMembersPanel: () =>
        set(
          (s) => {
            const next = !s.membersPanelOpen;
            if (typeof window !== 'undefined') {
              localStorage.setItem('membersPanelOpen', String(next));
            }
            return { membersPanelOpen: next };
          },
          false,
          'toggleMembersPanel',
        ),

      // ── Messages display mode ──────────────────────────────
      messagesDisplayMode: getInitialMessagesDisplayMode(),
      toggleMessagesDisplayMode: () =>
        set(
          (s) => {
            const next = s.messagesDisplayMode === 'right-side' ? 'left-side' : 'right-side';
            if (typeof window !== 'undefined') {
              localStorage.setItem('messagesDisplayMode', next);
            }
            return { messagesDisplayMode: next };
          },
          false,
          'toggleMessagesDisplayMode',
        ),

      // ── Reply ──────────────────────────────────────────────
      replyingTo: null,
      setReplyingTo: (msg) => set({ replyingTo: msg }, false, 'setReplyingTo'),

      // ── Reset ──────────────────────────────────────────────
      resetChat: () =>
        set({
          conversations: [],
          activeConversationId: null,
          messagesByConvId: {},
          onlineUsers: new Set(),
          errorMessage: null,
          notification: null,
          replyingTo: null,
        }),
    }),
    { name: 'ChatStore' },
  ),
);

// ── Selectors ──────────────────────────────────────────────────────────────
export const selectConversations = (s: ChatStore) => s.conversations;
export const selectActiveConversation = (s: ChatStore) =>
  s.conversations.find((c) => c.id === s.activeConversationId) ?? null;
export const selectMessages = (convId: string) => (s: ChatStore) =>
  s.messagesByConvId[convId] ?? DEFAULT_MESSAGES_SLICE;
export const selectOnline = (userId: string) => (s: ChatStore) => s.onlineUsers.has(userId);
