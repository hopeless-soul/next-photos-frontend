import { api } from './axios';
import type { Conversation, Message, MessagePage } from '@/lib/chat/chat.types';

// ── Conversations ──────────────────────────────────────────────────────────

export const getConversations = (): Promise<Conversation[]> =>
  api.get<Conversation[]>('/conversations').then(r => r.data);

export const getConversation = (id: string): Promise<Conversation> =>
  api.get<Conversation>(`/conversations/${id}`).then(r => r.data);

type CreateDirectDto = { type: 'direct'; targetUserId: string };
type CreateGroupDto = { type: 'group'; participants: string[]; name?: string; description?: string; avatar?: string };
export type CreateConversationDto = CreateDirectDto | CreateGroupDto;

export const createConversation = (dto: CreateConversationDto): Promise<Conversation> =>
  api.post<Conversation>('/conversations', dto).then(r => r.data);

export const updateConversation = (
  id: string,
  dto: Partial<{ name: string; description: string; avatar: string }>,
): Promise<Conversation> =>
  api.patch<Conversation>(`/conversations/${id}`, dto).then(r => r.data);

export const inviteParticipants = (conversationId: string, participantIds: string[]): Promise<void> =>
  api.post(`/conversations/${conversationId}/participants`, { userIds: participantIds }).then(() => undefined);

export const leaveConversation = (conversationId: string): Promise<void> =>
  api.delete(`/conversations/${conversationId}/participants/me`).then(() => undefined);

export const deleteConversation = (conversationId: string): Promise<void> =>
  api.delete(`/conversations/${conversationId}`).then(() => undefined);

export const removeParticipant = (conversationId: string, userId: string): Promise<void> =>
  api.delete(`/conversations/${conversationId}/participants/${userId}`).then(() => undefined);

export const updateParticipantRole = (
  conversationId: string,
  userId: string,
  role: 'ADMIN' | 'MEMBER',
): Promise<void> =>
  api.patch(`/conversations/${conversationId}/participants/${userId}/role`, { role }).then(() => undefined);

// ── Messages ───────────────────────────────────────────────────────────────

export const getMessages = (
  conversationId: string,
  cursor?: string,
  limit = 50,
): Promise<MessagePage> => {
  const params: Record<string, string | number> = { limit };
  if (cursor) params.cursor = cursor;
  return api.get<MessagePage>(`/conversations/${conversationId}/messages`, { params }).then(r => r.data);
};

export interface SendMessagePayload {
  content?: string;
  replyToId?: string;
  photoId?: string;
  photoUrl?: string;
  photoTitle?: string;
}

export const sendMessage = (
  conversationId: string,
  payload: SendMessagePayload | string,
  replyToId?: string,
): Promise<Message> => {
  const body = typeof payload === 'string'
    ? { content: payload, ...(replyToId ? { replyToMessageId: replyToId } : {}) }
    : {
        ...(payload.content ? { content: payload.content } : {}),
        ...(payload.replyToId ? { replyToMessageId: payload.replyToId } : {}),
        ...(payload.photoId ? { photoId: payload.photoId } : {}),
        ...(payload.photoUrl ? { photoUrl: payload.photoUrl } : {}),
        ...(payload.photoTitle ? { photoTitle: payload.photoTitle } : {}),
      };
  return api.post<Message>(`/conversations/${conversationId}/messages`, body).then(r => r.data);
};

export const editMessage = (
  conversationId: string,
  messageId: string,
  content: string,
): Promise<Message> =>
  api.patch<Message>(`/conversations/${conversationId}/messages/${messageId}`, { content }).then(r => r.data);

export const deleteMessage = (conversationId: string, messageId: string): Promise<void> =>
  api.delete(`/conversations/${conversationId}/messages/${messageId}`).then(() => undefined);
