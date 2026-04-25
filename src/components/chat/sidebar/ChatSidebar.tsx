'use client';

import { useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import Divider from '@mui/material/Divider';
import List from '@mui/material/List';
import Skeleton from '@mui/material/Skeleton';
import AddCommentOutlined from '@mui/icons-material/AddCommentOutlined';
import SettingsOutlined from '@mui/icons-material/SettingsOutlined';
import ChatOutlined from '@mui/icons-material/ChatOutlined';
import NextLink from 'next/link';
import { useAuthStore } from '@/store/auth.store';
import { useChatStore, selectConversations } from '@/store/chat.store';
import { useConversations } from '@/hooks/useConversations';
import ConversationItem from './ConversationItem';
import UserAvatar from '../../UserAvatar';
import NewConversationDialog from '../dialogs/NewConversationDialog';
import { ArrowBackIosOutlined, ArrowBackOutlined } from '@mui/icons-material';

export default function ChatSidebar() {
  const pathname = usePathname();
  const { user } = useAuthStore();
  const router = useRouter();

  const { isLoading } = useConversations();
  const conversations = useChatStore(selectConversations);
  const [newConvOpen, setNewConvOpen] = useState(false);

  const activeId = pathname.startsWith('/chat/') ? pathname.split('/')[2] : null;

  return (
    <Box
      sx={{
        width: 260,
        flexShrink: 0,
        display: 'flex',
        flexDirection: 'column',
        borderRight: '1px solid',
        borderColor: 'divider',
        height: '100%',
      }}
    >
      {/* Header */}
      <Box
        sx={{
          px: 2,
          py: 1.5,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }} onClick={() => router.push('/feed')}>
          <IconButton sx={{ p: 0 }} >
            <ArrowBackIosOutlined sx={{ fontSize: 16 }} />
          </IconButton>
          <Typography variant="h6" fontWeight={700} sx={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 0.5 }}>
            Messages
          </Typography>
        </Box>
        {user?.roles.includes('admin') && (
          <Tooltip title="New conversation">
            <IconButton size="small" onClick={() => setNewConvOpen(true)}>
              <AddCommentOutlined fontSize="small" />
            </IconButton>
          </Tooltip>
        )}
      </Box>
      <Divider />

      {/* Conversation list */}
      <Box sx={{ flex: 1, overflowY: 'auto' }}>
        {isLoading ? (
          <Box sx={{ px: 2, py: 1, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
            {[0, 1, 2].map((i) => (
              <Box key={i} sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <Skeleton variant="circular" width={36} height={36} />
                <Box sx={{ flex: 1 }}>
                  <Skeleton variant="text" width="70%" height={16} />
                  <Skeleton variant="text" width="40%" height={13} />
                </Box>
              </Box>
            ))}
          </Box>
        ) : conversations.length === 0 ? (
          <Typography
            variant="caption"
            color="text.disabled"
            sx={{ display: 'block', textAlign: 'center', mt: 4 }}
          >
            No conversations yet.
          </Typography>
        ) : (
          <List disablePadding>
            {conversations.map((conv) => (
              <ConversationItem
                key={conv.id}
                conversation={conv}
                currentUserId={user?.id ?? ''}
                active={conv.id === activeId}
              />
            ))}
          </List>
        )}
      </Box>

      <Divider />

      {/* User footer */}
      <Box
        sx={{
          px: 2,
          py: 1.5,
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
        }}
      >
        <UserAvatar
          username={user?.username}
          avatarUrl={user?.avatarUrl}
          size={36}
          fontSize={14}
        />
        <Typography variant="body2" fontWeight={600} sx={{ flex: 1 }} noWrap>
          {user?.username ?? 'Unknown'}
        </Typography>
        <Tooltip title="Settings">
          <IconButton size="small" component={NextLink} href="/settings">
            <SettingsOutlined fontSize="small" />
          </IconButton>
        </Tooltip>
      </Box>
      <NewConversationDialog
        open={newConvOpen}
        onClose={() => setNewConvOpen(false)}
        currentUserId={user?.id ?? ''}
      />
    </Box>
  );
}
