'use client';

import { useEffect } from 'react';
import { useAuthStore } from '@/store/auth.store';
import { useChatStore } from '@/store/chat.store';
import { connectSocket, disconnectSocket } from '@/lib/socket/socket';
import type { Message, Conversation, ConversationParticipant, PresenceMap } from '@/lib/chat/chat.types';

export default function SocketProvider() {
  const token = useAuthStore((s) => s.token);
  const currentUserId = useAuthStore((s) => s.user?.id);
  const appendMessage = useChatStore((s) => s.appendMessage);
  const updateMessage = useChatStore((s) => s.updateMessage);
  const softDeleteMessage = useChatStore((s) => s.softDeleteMessage);
  const softDeleteMessageById = useChatStore((s) => s.softDeleteMessageById);
  const upsertConversation = useChatStore((s) => s.upsertConversation);
  const addParticipant = useChatStore((s) => s.addParticipant);
  const removeParticipant = useChatStore((s) => s.removeParticipant);
  const updateParticipantRole = useChatStore((s) => s.updateParticipantRole);
  const setUserOnline = useChatStore((s) => s.setUserOnline);
  const setUserOffline = useChatStore((s) => s.setUserOffline);
  const resetPresence = useChatStore((s) => s.resetPresence);
  const setPresenceSnapshot = useChatStore((s) => s.setPresenceSnapshot);
  const setNotification = useChatStore((s) => s.setNotification);

  useEffect(() => {
    if (!token) return;

    const socket = connectSocket(token);
    console.log('[Socket] Socket object:', socket);
    console.log('[Socket] Socket connected:', socket.connected);

    // ── Named handlers (required for socket.off cleanup) ────────────────────

    function handleConnect() {
      console.log('[Socket] Connected');
      console.log('[Socket] Socket ID:', socket.id);
      resetPresence();
      if (currentUserId) setUserOnline(currentUserId);

      socket.emit('presence:contacts', {});
      console.log('[Socket] Emitted presence:contacts');

      // Retry once after 500ms in case the backend gateway wasn't ready on first emit
      setTimeout(() => {
        if (!useChatStore.getState().hasPresenceSnapshot) {
          socket.emit('presence:contacts', {});
          console.log('[Socket] Retried presence:contacts (no snapshot yet)');
        }
      }, 500);
      
      // Join all loaded conversation rooms (backend auto-joins on connect, but
      // this ensures rooms are joined for conversations created while disconnected)
      const { conversations } = useChatStore.getState();
      conversations.forEach((c) => {
        socket.emit('conversation:join', { conversationId: c.id });
        console.log('[Socket] Joining room:', c.id);
      });
    }

    function handleDisconnect(reason: string) {
      console.log('[Socket] Disconnected:', reason);
    }

    function handleConnectError(err: { message?: string }) {
      console.error('[Socket] connect_error:', err.message);
      if (err.message?.includes('Unauthorized')) {
        disconnectSocket();
      }
    }

    function handleMessageCreated(msg: Message) {
      console.log('[Socket] message.created', {
        conversationId: msg.conversationId,
        messageId: msg.id,
        authorId: msg.authorId,
        contentPreview: msg.content?.slice(0, 50) ?? '(photo)',
        createdAt: msg.createdAt,
      });
      // Defensive check: only append if message has required fields
      if (!msg.conversationId) {
        console.warn('[Socket] message.created missing conversationId, skipping append');
        return;
      }
      if (!msg.authorId) {
        console.warn('[Socket] message.created missing authorId, skipping append');
        return;
      }
      appendMessage(msg.conversationId, msg);
    }

    function handleMessageUpdated(msg: Message) {
      console.log('[Socket] message.updated', msg);
      updateMessage(msg.conversationId, msg);
    }

    // Spec payload: { messageId: string } — conversationId optional bonus field.
    function handleMessageDeleted(payload: { messageId: string; conversationId?: string }) {
      console.log('[Socket] message.deleted', payload);
      if (payload.conversationId) {
        softDeleteMessage(payload.conversationId, payload.messageId);
      } else {
        softDeleteMessageById(payload.messageId);
      }
    }

    function handleConversationUpdated(conv: Conversation) {
      console.log('[Socket] conversation.updated', conv);
      upsertConversation(conv);
    }

    function handleParticipantAdded(p: ConversationParticipant & { conversationId?: string }) {
      console.log('[Socket] conversation.participant_added', p);
      if (p.conversationId) addParticipant(p.conversationId, p);
      setNotification({ message: `${p.user?.username ?? 'Someone'} joined the conversation.`, severity: 'info' });
    }

    function handleParticipantRemoved(payload: { userId: string; conversationId?: string }) {
      console.log('[Socket] conversation.participant_removed', payload);
      if (payload.conversationId) removeParticipant(payload.conversationId, payload.userId);
      setNotification({ message: 'A participant was removed from the conversation.', severity: 'info' });
    }

    function handleParticipantLeft(payload: { userId: string; conversationId?: string }) {
      console.log('[Socket] conversation.participant_left', payload);
      if (payload.conversationId) removeParticipant(payload.conversationId, payload.userId);
      setNotification({ message: 'A participant left the conversation.', severity: 'info' });
    }

    function handleParticipantRoleChanged(payload: { conversationId: string; userId: string; role: string }) {
      console.log('[Socket] conversation.participant_role_changed', payload);
      updateParticipantRole(payload.conversationId, payload.userId, payload.role);
    }

    function handleUserOnline(payload: { userId: string }) {
      console.log('[Socket] user.online', payload);
      setUserOnline(payload.userId);
    }

    function handleUserOffline(payload: { userId: string }) {
      console.log('[Socket] user.offline', payload);
      setUserOffline(payload.userId);
    }

    function handlePresenceSnapshot(payload: { presenceMap: PresenceMap }) {
      console.log('[Socket] presence:snapshot', payload);
      setPresenceSnapshot(payload.presenceMap);
    }

    // ── Register handlers ───────────────────────────────────────────────────
    // presence:snapshot must be registered before connect so the response is
    // caught when handleConnect emits presence:contacts on reconnect.
    socket.on('presence:snapshot', handlePresenceSnapshot);
    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);
    socket.on('connect_error', handleConnectError);
    socket.on('message.created', handleMessageCreated);
    socket.on('message.updated', handleMessageUpdated);
    socket.on('message.deleted', handleMessageDeleted);
    socket.on('conversation.updated', handleConversationUpdated);
    socket.on('conversation.participant_added', handleParticipantAdded);
    socket.on('conversation.participant_removed', handleParticipantRemoved);
    socket.on('conversation.participant_left', handleParticipantLeft);
    socket.on('conversation.participant_role_changed', handleParticipantRoleChanged);
    socket.on('user.online', handleUserOnline);
    socket.on('user.offline', handleUserOffline);

    // If already connected when this effect mounts, trigger a manual connect
    // event so rooms are joined immediately without waiting for reconnect.
    if (socket.connected) {
      handleConnect();
    }

    return () => {
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
      socket.off('connect_error', handleConnectError);
      socket.off('message.created', handleMessageCreated);
      socket.off('message.updated', handleMessageUpdated);
      socket.off('message.deleted', handleMessageDeleted);
      socket.off('conversation.updated', handleConversationUpdated);
      socket.off('conversation.participant_added', handleParticipantAdded);
      socket.off('conversation.participant_removed', handleParticipantRemoved);
      socket.off('conversation.participant_left', handleParticipantLeft);
      socket.off('conversation.participant_role_changed', handleParticipantRoleChanged);
      socket.off('user.online', handleUserOnline);
      socket.off('user.offline', handleUserOffline);
      socket.off('presence:snapshot', handlePresenceSnapshot);
    };
  }, [token]);

  useEffect(() => {
    if (!token) disconnectSocket();
  }, [token]);

  return null;
}
