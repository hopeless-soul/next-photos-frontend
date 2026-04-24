'use client';

import { useState } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Avatar from '@mui/material/Avatar';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemAvatar from '@mui/material/ListItemAvatar';
import ListItemText from '@mui/material/ListItemText';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import PersonRemoveOutlined from '@mui/icons-material/PersonRemoveOutlined';
import AddOutlined from '@mui/icons-material/AddOutlined';
import { useChatStore, selectOnline } from '@/store/chat.store';
import { removeParticipant } from '@/lib/api/chat.api';
import type { Conversation } from '@/lib/chat/chat.types';
import UserAvatar from '../UserAvatar';
import InviteParticipantsDialog from './dialogs/InviteParticipantsDialog';

interface Props {
  conversation: Conversation;
  currentUserId: string;
}

function PresenceDot({ userId, forceValue }: { userId?: string; forceValue?: boolean }) {
  const storeOnline = useChatStore(selectOnline(userId ?? ''));
  const online = forceValue !== undefined ? forceValue : storeOnline;
  return (
    <Box
      sx={{
        position: 'absolute',
        bottom: 0,
        right: 0,
        width: 10,
        height: 10,
        borderRadius: '50%',
        bgcolor: online ? 'success.main' : 'text.disabled',
        border: '2px solid',
        borderColor: 'background.paper',
        transition: 'background-color 0.3s',
      }}
    />
  );
}

function PresenceStatusLabel({ userId, forceValue }: { userId?: string; forceValue?: boolean }) {
  const storeOnline = useChatStore(selectOnline(userId ?? ''));
  const online = forceValue !== undefined ? forceValue : storeOnline;
  return (
    <Typography variant="caption" color={online ? 'success.main' : 'text.secondary'} sx={{ mt: -0.5 }}>
      {online ? 'Online' : 'Offline'}
    </Typography>
  );
}

export default function MembersPanel({ conversation, currentUserId }: Props) {
  const setError = useChatStore((s) => s.setError);
  const { participants } = conversation;
  const validParticipants = participants.filter((p) => p.user?.id);

  const myRole = participants.find((p) => p.user.id === currentUserId)?.role;
  const canManage = myRole === 'OWNER' || myRole === 'ADMIN';

  const [inviteOpen, setInviteOpen] = useState(false);

  async function handleRemove(userId: string) {
    try {
      await removeParticipant(conversation.id, userId);
      // Store update comes via socket conversation.participant_removed
    } catch {
      setError('Failed to remove participant.');
    }
  }

  return (
    <Box
      sx={{
        // width: 220,
        width: 240,
        flexShrink: 0,
        display: 'flex',
        flexDirection: 'column',
        borderLeft: '1px solid',
        borderColor: 'divider',
        height: '100%',
        overflow: 'hidden',
      }}
    >
      <Box sx={{ px: 2, py: 1.5, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Typography variant="body2" fontWeight={700}>
          Members{' '}
          <Typography component="span" variant="caption" color="text.disabled">
            ({conversation.participants.length})
          </Typography>
        </Typography>
        {canManage && (
          <Tooltip title="Add member">
            <IconButton size="small" onClick={() => setInviteOpen(true)} sx={{ width: 22, height: 22, border: '1px solid', borderColor: 'divider' }}>
              <AddOutlined sx={{ fontSize: 14 }} />
            </IconButton>
          </Tooltip>
        )}
      </Box>
      <Divider />
      <InviteParticipantsDialog open={inviteOpen} conversation={conversation} onClose={() => setInviteOpen(false)} />
      <List disablePadding sx={{ overflowY: 'auto', flex: 1 }}>
        {validParticipants.sort((a, b) => a.user.username.localeCompare(b.user.username)).map((p, idx) => (
          <ListItem
            key={`${conversation.id}-${p.user.id}-${idx}`}
            disableGutters
            sx={{ px: 1.5, py: 0.75 }}
            // secondaryAction={
            //   canManage && p.user.id !== currentUserId ? (
            //     <Tooltip title="Remove">
            //       <IconButton
            //         size="small"
            //         edge="end"
            //         onClick={() => handleRemove(p.user.id)}
            //         sx={{ color: 'text.disabled', '&:hover': { color: 'error.main' } }}
            //       >
            //         <PersonRemoveOutlined sx={{ fontSize: 15 }} />
            //       </IconButton>
            //     </Tooltip>
            //   ) : undefined
            // }
          >
            <ListItemAvatar sx={{ minWidth: 44 }}>
              <Box sx={{ position: 'relative', display: 'inline-block' }}>
                <UserAvatar
                  username={p.user?.username ?? 'Unknown'}
                />
                <PresenceDot userId={p.user.id} forceValue={currentUserId === p.user.id ? true : undefined} />
              </Box>
            </ListItemAvatar>
            <Box sx={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
              <Typography variant="body2" fontWeight={600} noWrap>
                {p.user?.username ?? 'Unknown'}
                {currentUserId === p.user.id ? (
                  <Typography variant="caption" fontStyle='italic' color={'text.disabled'} sx={{ mt: -0.5 }}>
                    {'  (You)'}
                  </Typography>
                ) : null}

              </Typography>
              <PresenceStatusLabel userId={p.user.id} forceValue={currentUserId === p.user.id ? true : undefined} />
            </Box>
            <Chip
              label={p.role}
              size="small"
              color={p.role === 'MEMBER' ? 'default' : 'secondary'}
              sx={{ fontSize: '0.6rem', height: 18, ml: 0.5, flexShrink: 0 }}
            />
          </ListItem>
        ))}
      </List>
    </Box>
  );
}
