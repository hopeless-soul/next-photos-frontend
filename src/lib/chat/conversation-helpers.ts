import type { Conversation, ConversationParticipant } from './chat.types';

export const AVATAR_COLORS = [
  '#5C6BC0', '#42A5F5', '#26A69A', '#66BB6A',
  '#FFA726', '#EF5350', '#AB47BC', '#26C6DA',
  '#EC407A', '#8D6E63',
];

/**
 * Returns the other participant in a direct message conversation.
 * Returns null for group conversations.
 */
export function getOtherParty(
  conv: Conversation,
  currentUserId: string
): ConversationParticipant | null {
  if (conv.type !== 'direct') return null;
  return conv.participants.find((p) => p.user.id !== currentUserId) ?? null;
}

/**
 * Returns the display name for a conversation.
 * For groups: returns group name or "Unnamed group"
 * For DMs: returns other participant's username or "Unknown"
 */
export function getDisplayName(
  conv: Conversation,
  currentUserId: string
): string {
  if (conv.type === 'group') return conv.name ?? 'Unnamed group';
  if (!currentUserId) return 'Loading…';
  const other = getOtherParty(conv, currentUserId);
  return other?.user?.username ?? 'Unknown';
}

/**
 * Extracts initials from a name for avatar display.
 * Takes first letter of first two words, or first two letters if single word.
 */
export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

/**
 * Generates a consistent color for an avatar based on the name.
 * Uses hash function to ensure same name always produces same color.
 */
export function getAvatarColor(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

/**
 * Returns the avatar URL for a conversation.
 * For groups: returns the group avatar if set
 * For DMs: returns the other participant's avatar
 */
export function getConversationAvatarUrl(
  conv: Conversation,
  currentUserId: string
): string | null {
  if (conv.type === 'group') return conv.avatar ?? null;
  const otherParty = getOtherParty(conv, currentUserId);
  return otherParty?.user?.avatarUrl ?? null;
}
