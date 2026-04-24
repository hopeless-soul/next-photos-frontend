'use client';

import { useState, useEffect } from 'react';
import Box from '@mui/material/Box';
import Skeleton from '@mui/material/Skeleton';
import Typography from '@mui/material/Typography';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';
import { useAuthStore } from '@/store/auth.store';
import { useChatStore } from '@/store/chat.store';
import { getConversation } from '@/lib/api/chat.api';
import { getSocket } from '@/lib/socket/socket';
import type { User } from '@/lib/api/users.api';
import type { AppRole } from '@/lib/chat/chat.types';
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
        <Box sx={{ flex: 1 }}>
          <Skeleton variant="rectangular" sx={{ height: '100%' }} />
        </Box>
        <Box sx={{ borderTop: '1px solid', borderColor: 'divider', px: 2, py: 1.5, flexShrink: 0 }}>
          <Skeleton variant="rectangular" height={36} sx={{ borderRadius: 1 }} />
        </Box>
      </Box>
    </Box>
  );
}

export default function ConversationView({ conversationId }: Props) {
  const { user } = useAuthStore();
  const upsertConversation = useChatStore((s) => s.upsertConversation);
  const membersPanelOpen = useChatStore((s) => s.membersPanelOpen);
  const toggleMembersPanel = useChatStore((s) => s.toggleMembersPanel);
  const toggleMessagesDisplayMode = useChatStore((s) => s.toggleMessagesDisplayMode);
  const replyingTo = useChatStore((s) => s.replyingTo);
  const setReplyingTo = useChatStore((s) => s.setReplyingTo);
  const notification = useChatStore((s) => s.notification);
  const setNotification = useChatStore((s) => s.setNotification);

  // Read live conversation directly from store — updated by fetch below and socket events
  const conversation = useChatStore((s) =>
    s.conversations.find((c) => c.id === conversationId) ?? null
  );

  const [fetching, setFetching] = useState(false);
  const [fetchError, setFetchError] = useState(false);

  const currentUser: User | null = user
    ? { ...user, roles: user.roles as AppRole[] }
    : null;

  useEffect(() => {
    setFetching(true);
    setFetchError(false);

    getConversation(conversationId)
      .then((conv) => {
        upsertConversation(conv);
        const socket = getSocket();
        if (socket?.connected) {
          socket.emit('conversation:join', { conversationId: conv.id });
        }
      })
      .catch(() => setFetchError(true))
      .finally(() => setFetching(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conversationId]);

  if (fetchError && !conversation) {
    return (
      <Box sx={{ display: 'flex', flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <Typography color="text.secondary" variant="body2">
          Could not load conversation.
        </Typography>
      </Box>
    );
  }

  if ((fetching && !conversation) || !currentUser) {
    return <ConversationSkeleton />;
  }

  if (!conversation) {
    return <ConversationSkeleton />;
  }

  const isGroup = conversation.type === 'group';

  return (
    <Box sx={{ display: 'flex', height: '100%', overflow: 'hidden' }}>
      <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', minWidth: 0 }}>
        <ConversationHeader
          conversation={conversation}
          currentUser={currentUser}
          onToggleMembers={isGroup ? toggleMembersPanel : undefined}
          onToggleMessagesDisplayMode={toggleMessagesDisplayMode}
        />
        <MessageFeed
          key={conversationId}
          conversation={conversation}
          onReply={setReplyingTo}
        />
        <MessageInput
          conversationId={conversationId}
          replyingTo={replyingTo}
          onClearReply={() => setReplyingTo(null)}
        />
      </Box>

      {isGroup && membersPanelOpen && (
        <MembersPanel conversation={conversation} currentUserId={currentUser.id} />
      )}

      <Snackbar
        open={!!notification}
        autoHideDuration={4000}
        onClose={() => setNotification(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          severity={notification?.severity ?? 'info'}
          onClose={() => setNotification(null)}
          variant="filled"
          sx={{ width: '100%' }}
        >
          {notification?.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
