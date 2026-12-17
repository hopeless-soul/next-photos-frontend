'use client';

import { useRouter } from 'next/navigation';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemAvatar from '@mui/material/ListItemAvatar';
import ListItemText from '@mui/material/ListItemText';
import Avatar from '@mui/material/Avatar';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import GroupOutlined from '@mui/icons-material/GroupOutlined';
import { alpha } from '@mui/material/styles';
import type { AppRole, Conversation, ConversationParticipant, ConversationRole } from '@/lib/chat/chat.types';
import UserAvatar from '@/components/UserAvatar';
import { User } from '@/lib/api/users.api';
import { useChatStore } from '@/store/chat.store';
import { PresenceDot } from '../PresenceDot';
import { getDisplayName, getOtherParty, getConversationAvatarUrl } from '@/lib/chat/conversation-helpers';

interface Props {
  conversation: Conversation;
  currentUserId: string;
  active: boolean;
}

export default function ConversationItem({ conversation, currentUserId, active }: Props) {
  const router = useRouter();
  const displayName = getDisplayName(conversation, currentUserId);
  const otherUserId = getOtherParty(conversation, currentUserId)?.user.id ?? null;
  const avatarUrl = getConversationAvatarUrl(conversation, currentUserId);

  return (
    <ListItem disablePadding>
      <ListItemButton
        onClick={() => router.push(`/chat/${conversation.id}`)}
        sx={{
          px: 2,
          py: 1,
          borderLeft: active ? '3px solid' : '3px solid transparent',
          borderColor: active ? 'primary.main' : 'transparent',
          bgcolor: active ? (theme) => alpha(theme.palette.primary.main, 0.12) : 'transparent',
          '&:hover': { bgcolor: (theme) => active ? alpha(theme.palette.primary.main, 0.14) : 'action.hover' },
          transition: 'background-color 0.15s, border-color 0.15s',
        }}
      >
        <ListItemAvatar sx={{ minWidth: 48 }}>
          <Box sx={{ position: 'relative', display: 'inline-block' }}>

            {conversation.type === 'group' ? (
              conversation.avatar ? (
                <UserAvatar
                  username={conversation.name ?? 'Group conversation'}
                  avatarUrl={conversation.avatar}
                  size={36}
                  fontSize={14}
                />
              ) : (
                <Avatar
                  sx={{
                    width: 36,
                    height: 36,
                    bgcolor: 'primary.main',
                    fontSize: '0.8rem',
                    fontWeight: 600,
                  }}
                >
                  <GroupOutlined fontSize="small" />
                </Avatar>
              )
            ) : conversation.type === 'direct' ? (
              <UserAvatar
                username={displayName}
                avatarUrl={avatarUrl}
                size={36}
                fontSize={14}
              />
            ) : null}
            <PresenceDot userId={otherUserId} />
          </Box>
        </ListItemAvatar>

        <ListItemText
          disableTypography
          primary={
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.25 }}>
              <Typography variant="body2" fontWeight={600} noWrap>
                {displayName}
              </Typography>
              <Typography variant="caption" color="text.disabled" lineHeight={1}>
                {conversation.type === 'direct' ? 'Direct' : 'Group'}
              </Typography>
            </Box>
          }
          sx={{ m: 0 }}
        />
      </ListItemButton>
    </ListItem>
  );
}
