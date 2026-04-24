import { User } from "../api/users.api";

export type ConversationType = 'direct' | 'group';
export type ConversationRole = 'OWNER' | 'ADMIN' | 'MEMBER';
export type AppRole = 'user' | 'admin' | 'bot';

// export interface User {
//   id: string;
//   username: string;
//   lastSeen: string | null;
//   roles: AppRole[];
// }

export interface ConversationParticipant {
  id?: string;
  conversationId?: string;
  userId: string;
  user: User;
  role: ConversationRole;
  joinedAt: string;
}

export interface Conversation {
  id: string;
  type: ConversationType;
  name: string | null;
  avatar: string | null;
  description: string | null;
  participants: ConversationParticipant[];
  createdAt: string;
  updatedAt: string;
}

export type MessageType = 'user' | 'system';
export type SystemEventType = 'participant_added' | 'participant_removed' | 'participant_left' | 'conversation_renamed' | 'conversation_avatar_changed';

export interface Message {
  id: string;
  conversationId: string;
  type: MessageType;
  authorId: string;
  author: Pick<User, 'id' | 'username' | 'avatarUrl'>;
  content: string | null;
  replyToId: string | null;
  replyTo: Pick<Message, 'id' | 'content' | 'authorId' | 'author'> | null;
  editedAt: string | null;
  deletedAt: string | null;
  createdAt: string;
  updatedAt: string;
  version: number;
  // Photo attachment
  photoId: string | null;
  photoUrl: string | null;
  photoTitle: string | null;
  // System message fields
  systemEvent: SystemEventType | null;
  eventData: Record<string, any> | null;
}

export interface MessagePage {
  data: Message[];
  nextCursor: string | null;
}

export interface PresenceEntry {
  username: string;
  isOnline: boolean;
}

export interface PresenceMap {
  [userId: string]: PresenceEntry;
}
