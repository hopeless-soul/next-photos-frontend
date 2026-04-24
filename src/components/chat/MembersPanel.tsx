'use client';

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
import { useChatStore, selectOnline } from '@/store/chat.store';
import { removeParticipant } from '@/lib/api/chat.api';
import type { Conversation } from '@/lib/chat/chat.types';

interface Props {
  conversation: Conversation;
  currentUserId: string;
}

function PresenceDot({ userId }: { userId: string }) {
  const online = useChatStore(selectOnline(userId));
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

export default function MembersPanel({ conversation, currentUserId }: Props) {
  const setError = useChatStore((s) => s.setError);
  const { participants } = conversation;
  const validParticipants = participants.filter((p) => p.userId);

  const myRole = participants.find((p) => p.userId === currentUserId)?.role;
  const canRemove = myRole === 'OWNER' || myRole === 'ADMIN';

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
        width: 220,
        flexShrink: 0,
        display: 'flex',
        flexDirection: 'column',
        borderLeft: '1px solid',
        borderColor: 'divider',
        height: '100%',
        overflow: 'hidden',
      }}
    >
      <Box sx={{ px: 2, py: 1.5, flexShrink: 0 }}>
        <Typography variant="body2" fontWeight={700}>
          Members{' '}
          <Typography component="span" variant="caption" color="text.disabled">
            ({validParticipants.length})
          </Typography>
        </Typography>
      </Box>
      <Divider />
      <List disablePadding sx={{ overflowY: 'auto', flex: 1 }}>
        {validParticipants.map((p, idx) => (
          <ListItem
            key={`${conversation.id}-${p.userId}-${idx}`}
            disableGutters
            sx={{ px: 1.5, py: 0.75 }}
            secondaryAction={
              canRemove && p.userId !== currentUserId ? (
                <Tooltip title="Remove">
                  <IconButton
                    size="small"
                    edge="end"
                    onClick={() => handleRemove(p.userId)}
                    sx={{ color: 'text.disabled', '&:hover': { color: 'error.main' } }}
                  >
                    <PersonRemoveOutlined sx={{ fontSize: 15 }} />
                  </IconButton>
                </Tooltip>
              ) : undefined
            }
          >
            <ListItemAvatar sx={{ minWidth: 44 }}>
              <Box sx={{ position: 'relative', display: 'inline-block' }}>
                <Avatar
                  sx={{
                    width: 32,
                    height: 32,
                    bgcolor: 'primary.main',
                    fontSize: '0.7rem',
                    fontWeight: 600,
                  }}
                >
                  {p.user?.username?.slice(0, 2).toUpperCase() ?? '?'}
                </Avatar>
                <PresenceDot userId={p.userId} />
              </Box>
            </ListItemAvatar>
            <ListItemText
              primary={
                <Typography variant="caption" fontWeight={600} noWrap>
                  {p.user?.username ?? 'Unknown'}
                  {p.userId === currentUserId && (
                    <Typography component="span" variant="caption" color="text.disabled" sx={{ ml: 0.5 }}>
                      (you)
                    </Typography>
                  )}
                </Typography>
              }
              sx={{ m: 0, minWidth: 0 }}
            />
            <Chip
              label={p.role}
              size="small"
              color={p.role === 'MEMBER' ? 'default' : 'warning'}
              sx={{ fontSize: '0.6rem', height: 18, ml: 0.5, flexShrink: 0 }}
            />
          </ListItem>
        ))}
      </List>
    </Box>
  );
}
