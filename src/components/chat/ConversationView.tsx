'use client';

import { useState } from 'react';
import Box from '@mui/material/Box';
import Skeleton from '@mui/material/Skeleton';
import { useAuthStore } from '@/store/auth.store';
import type { AppRole, Conversation, Message, User } from '@/lib/chat/chat.types';
import ConversationHeader from './ConversationHeader';
import MessageFeed from './MessageFeed';
import MessageInput from './MessageInput';
import MembersPanel from './MembersPanel';

interface Props {
  conversationId: string;
}

function ConversationSkeleton() {
  return (
    <Box sx={{ display: 'flex', height: '100%', overflow: 'hidden' }}>
      <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', minWidth: 0 }}>
        {/* Header skeleton */}
        <Box
          sx={{
            height: 56,
            px: 2,
            display: 'flex',
            alignItems: 'center',
            gap: 1.5,
            borderBottom: '1px solid',
            borderColor: 'divider',
            flexShrink: 0,
          }}
        >
          <Skeleton variant="circular" width={32} height={32} />
          <Box sx={{ flex: 1 }}>
            <Skeleton variant="text" width="30%" height={16} />
            <Skeleton variant="text" width="20%" height={13} />
          </Box>
        </Box>

        {/* Messages skeleton */}
        <Box sx={{ flex: 1 }}>
          <Skeleton variant="rectangular" sx={{ height: '100%' }} />
        </Box>

        {/* Input skeleton */}
        <Box
          sx={{
            borderTop: '1px solid',
            borderColor: 'divider',
            px: 2,
            py: 1.5,
            flexShrink: 0,
          }}
        >
          <Skeleton variant="rectangular" height={36} sx={{ borderRadius: 1 }} />
        </Box>
      </Box>
    </Box>
  );
}

export default function ConversationView({ conversationId }: Props) {
  // TODO: replace with your API hook — fetch conversation by conversationId
  const [conversation, setConversation] = useState<Conversation | null>(null);
  const [membersPanelOpen, setMembersPanelOpen] = useState(true);
  const [replyingTo, setReplyingTo] = useState<Message | null>(null);

  const { user } = useAuthStore();
  const currentUser: User | null = user
    ? { ...user, roles: user.roles as AppRole[] }
    : null;

  if (!conversation || !currentUser) {
    return <ConversationSkeleton />;
  }

  const isGroup = conversation.type === 'group';

  return (
    <Box sx={{ display: 'flex', height: '100%', overflow: 'hidden' }}>
      {/* Main chat column */}
      <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', minWidth: 0 }}>
        <ConversationHeader
          conversation={conversation}
          currentUser={currentUser}
          onToggleMembers={isGroup ? () => setMembersPanelOpen((p) => !p) : undefined}
        />
        <MessageFeed
          key={currentUser.id}
          conversation={conversation}
          onReply={setReplyingTo}
        />
        <MessageInput
          conversationId={conversationId}
          replyingTo={replyingTo}
          onClearReply={() => setReplyingTo(null)}
        />
      </Box>

      {/* Right members panel (group only) */}
      {isGroup && membersPanelOpen && (
        <MembersPanel conversation={conversation} currentUserId={currentUser.id} />
      )}
    </Box>
  );
}
