'use client';

import { useState } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemAvatar from '@mui/material/ListItemAvatar';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import PersonRemoveOutlined from '@mui/icons-material/PersonRemoveOutlined';
import AddOutlined from '@mui/icons-material/AddOutlined';
import StarOutlined from '@mui/icons-material/StarOutlined';
import StarBorderOutlined from '@mui/icons-material/StarBorderOutlined';
import { useChatStore, selectOnline } from '@/store/chat.store';
import { removeParticipant, updateParticipantRole, getConversation } from '@/lib/api/chat.api';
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
  const upsertConversation = useChatStore((s) => s.upsertConversation);
  const updateParticipantRoleStore = useChatStore((s) => s.updateParticipantRole);
  const { participants } = conversation;
  const validParticipants = participants.filter((p) => p.user?.id);

  const myRole = participants.find((p) => p.user.id === currentUserId)?.role;
  const isOwner = myRole === 'OWNER';
  const canManage = myRole === 'OWNER' || myRole === 'ADMIN';

  const [inviteOpen, setInviteOpen] = useState(false);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  async function handleRemove(userId: string) {
    try {
      await removeParticipant(conversation.id, userId);
      getConversation(conversation.id).then(upsertConversation).catch(() => {});
    } catch {
      setError('Failed to remove participant.');
    }
  }

  async function handleRoleToggle(userId: string, currentRole: string) {
    const newRole = currentRole === 'ADMIN' ? 'MEMBER' : 'ADMIN';
    try {
      await updateParticipantRole(conversation.id, userId, newRole);
      updateParticipantRoleStore(conversation.id, userId, newRole);
    } catch {
      setError('Failed to update role.');
    }
  }

  return (
    <Box
      sx={{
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
        {validParticipants
          .sort((a, b) => a.user.username.localeCompare(b.user.username))
          .map((p, idx) => {
            const isSelf = p.user.id === currentUserId;
            const isHovered = hoveredId === p.user.id;
            const showActions = isHovered && !isSelf;

            // OWNER can toggle anyone's admin; ADMIN can only remove MEMBERs
            const canToggleRole = isOwner && p.role !== 'OWNER';
            const canRemove = isOwner
              ? p.role !== 'OWNER'
              : myRole === 'ADMIN' && p.role === 'MEMBER';

            return (
              <ListItem
                key={`${conversation.id}-${p.user.id}-${idx}`}
                disableGutters
                onMouseEnter={() => setHoveredId(p.user.id)}
                onMouseLeave={() => setHoveredId(null)}
                sx={{ px: 1.5, py: 0.75, position: 'relative' }}
              >
                <ListItemAvatar sx={{ minWidth: 44 }}>
                  <Box sx={{ position: 'relative', display: 'inline-block' }}>
                    <UserAvatar username={p.user?.username ?? 'Unknown'} />
                    <PresenceDot userId={p.user.id} forceValue={isSelf ? true : undefined} />
                  </Box>
                </ListItemAvatar>
                <Box sx={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
                  <Typography variant="body2" fontWeight={600} noWrap>
                    {p.user?.username ?? 'Unknown'}
                    {isSelf && (
                      <Typography component="span" variant="caption" fontStyle="italic" color="text.disabled">
                        {'  (You)'}
                      </Typography>
                    )}
                  </Typography>
                  <PresenceStatusLabel userId={p.user.id} forceValue={isSelf ? true : undefined} />
                </Box>

                {/* Right slot: role chip fades out on hover, action buttons fade in */}
                <Box
                  sx={{
                    flexShrink: 0,
                    ml: 0.5,
                    display: 'flex',
                    alignItems: 'center',
                    // Always reserve space for the chip so the row doesn't jump
                    minWidth: (canToggleRole || canRemove) ? 52 : 'auto',
                    position: 'relative',
                  }}
                >
                  {/* Role chip — always rendered so width is reserved */}
                  <Chip
                    label={p.role}
                    size="small"
                    color={p.role === 'MEMBER' ? 'default' : 'secondary'}
                    sx={{
                      fontSize: '0.6rem',
                      height: 18,
                      opacity: showActions && (canToggleRole || canRemove) ? 0 : 1,
                      transition: 'opacity 0.15s ease',
                      pointerEvents: 'none',
                    }}
                  />

                  {/* Hover action buttons — absolutely overlap the chip */}
                  {(canToggleRole || canRemove) && (
                    <Box
                      sx={{
                        position: 'absolute',
                        inset: 0,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'flex-end',
                        gap: 0.25,
                        opacity: showActions ? 1 : 0,
                        transform: showActions ? 'scale(1)' : 'scale(0.8)',
                        transition: 'opacity 0.15s ease, transform 0.15s ease',
                        pointerEvents: showActions ? 'auto' : 'none',
                      }}
                    >
                      {canToggleRole && (
                        <Tooltip title={p.role === 'ADMIN' ? 'Remove admin' : 'Make admin'}>
                          <IconButton
                            size="small"
                            onClick={() => handleRoleToggle(p.user.id, p.role)}
                            sx={{
                              width: 22, height: 22,
                              color: p.role === 'ADMIN' ? 'warning.main' : 'text.disabled',
                              '&:hover': { color: 'warning.main' },
                            }}
                          >
                            {p.role === 'ADMIN'
                              ? <StarOutlined sx={{ fontSize: 14 }} />
                              : <StarBorderOutlined sx={{ fontSize: 14 }} />
                            }
                          </IconButton>
                        </Tooltip>
                      )}
                      {canRemove && (
                        <Tooltip title="Remove from conversation">
                          <IconButton
                            size="small"
                            onClick={() => handleRemove(p.user.id)}
                            sx={{ width: 22, height: 22, color: 'text.disabled', '&:hover': { color: 'error.main' } }}
                          >
                            <PersonRemoveOutlined sx={{ fontSize: 14 }} />
                          </IconButton>
                        </Tooltip>
                      )}
                    </Box>
                  )}
                </Box>
              </ListItem>
            );
          })}
      </List>
    </Box>
  );
}
