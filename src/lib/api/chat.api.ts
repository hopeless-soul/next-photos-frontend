import { api } from './axios';
import type { Conversation } from '@/lib/chat/chat.types';

// GET /conversations — jwt required, no body/query
export const getConversations = (): Promise<Conversation[]> =>
  api.get<Conversation[]>('/conversations').then(r => r.data);
