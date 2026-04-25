'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Avatar from '@mui/material/Avatar';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogActions from '@mui/material/DialogActions';
import Button from '@mui/material/Button';
import MoreVertOutlined from '@mui/icons-material/MoreVertOutlined';
import DeleteOutlineOutlined from '@mui/icons-material/DeleteOutlineOutlined';
import GroupOutlined from '@mui/icons-material/GroupOutlined';
import PeopleOutlined from '@mui/icons-material/PeopleOutlined';
import { useChatStore, selectOnline } from '@/store/chat.store';
import { leaveConversation, deleteConversation } from '@/lib/api/chat.api';
import type { Conversation, ConversationParticipant } from '@/lib/chat/chat.types';
import type { User } from '@/lib/api/users.api';
import InviteParticipantsDialog from './dialogs/InviteParticipantsDialog';
import EditGroupDialog from './dialogs/EditGroupDialog';
import UserAvatar from '../UserAvatar';
import { CompareOutlined } from '@mui/icons-material';

interface Props {
  conversation: Conversation;
  currentUser: User;
  onToggleMembers?: () => void;
  onToggleMessagesDisplayMode?: () => void;
}

function getInitials(name: string): string {
  return name
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('');
}

function DmStatusLabel({ userId }: { userId: string }) {
  const online = useChatStore(selectOnline(userId));
  return (
    <Typography variant="caption" color={online ? 'success.main' : 'text.secondary'} sx={{ mt: -0.5 }}>
      {online ? 'Online' : 'Offline'}
    </Typography>
  );
}

function getOtherParty(conv: Conversation, currentUserId: string): ConversationParticipant | null {
  if (conv.type !== 'direct') return null;
  return conv.participants.find((p) => p.user.id !== currentUserId) ?? null;
}

function getDisplayName(conv: Conversation, currentUserId: string): string {
  if (conv.type === 'group') return conv.name ?? 'Unnamed group';
  if (!currentUserId) return 'Loading…';
  const other = getOtherParty(conv, currentUserId);
  return other?.user?.username ?? 'Unknown';
}

function getConversationAvatartUrl(conv: Conversation, currentUserId: string): string | null {
  if (conv.type === 'group') return conv.avatar ?? null;
  const otherParty = getOtherParty(conv, currentUserId);
  return otherParty?.user?.avatarUrl ?? null;
}

function PresenceDot({ userId }: { userId: string | null }) {
  // Presence always offline until you wire socket/API
  if (!userId) return null;

  const { onlineUsers } = useChatStore();
  const online = onlineUsers.has(userId ?? '');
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
        borderColor: 'background.default',
        transition: 'background-color 0.3s',
      }}
    />
  );
}

export default function ConversationHeader({ conversation, currentUser, onToggleMembers, onToggleMessagesDisplayMode }: Props) {
  const router = useRouter();
  const removeConversation = useChatStore((s) => s.removeConversation);
  const setError = useChatStore((s) => s.setError);

  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [leaveWarningOpen, setLeaveWarningOpen] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [editGroupOpen, setEditGroupOpen] = useState(false);

  const myRole = conversation.participants.find((p) => p.user.id === currentUser.id)?.role;
  const isAdminOrOwner = myRole === 'OWNER' || myRole === 'ADMIN';
  const isGroup = conversation.type === 'group';

  let displayName = getDisplayName(conversation, currentUser.id);
  let otherUserId: string | null = getOtherParty(conversation, currentUser.id)?.user.id ?? null;
  const initials = getInitials(displayName);
  const avatarUrl = getConversationAvatartUrl(conversation, currentUser.id);


  async function doDelete() {
    setDeleting(true);
    setDeleteConfirmOpen(false);
    try {
      await deleteConversation(conversation.id);
      removeConversation(conversation.id);
      router.push('/chat');
    } catch {
      setError('Failed to delete conversation.');
    } finally {
      setDeleting(false);
    }
  }

  async function doLeave() {
    setLeaveWarningOpen(false);
    setAnchorEl(null);
    try {
      await leaveConversation(conversation.id);
      removeConversation(conversation.id);
      router.push('/chat');
    } catch {
      setError('Failed to leave conversation.');
    }
  }

  function handleLeaveClick() {
    setAnchorEl(null);
    if (myRole === 'OWNER') {
      setLeaveWarningOpen(true);
    } else {
      doLeave();
    }
  }

  return (
    <>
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
        <Box sx={{ position: 'relative', display: 'inline-flex', flexShrink: 0 }}>
          {conversation.type === 'group' ? (
            conversation.avatar ? (
              <UserAvatar
                username={conversation.name ?? 'Group conversation'}
                avatarUrl={conversation.avatar}
                size={32}
                fontSize={14}
              />
            ) : (
              <Avatar
                sx={{
                  width: 32,
                  height: 32,
                  bgcolor: 'primary.main',
                  fontSize: '0.75rem',
                  fontWeight: 600,
                }}
              >
                {
                  conversation.type === 'group' ? (
                    <GroupOutlined sx={{ fontSize: 16 }} />
                  ) : (
                    initials
                  )
                }
              </Avatar>
            )
          ) : conversation.type === 'direct' ? (
            <UserAvatar
              username={displayName}
              avatarUrl={avatarUrl}
              size={32}
              fontSize={14}
            />
          ) : null}
          <PresenceDot userId={otherUserId} />
        </Box>

        <Box sx={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
          <Typography variant="body2" fontWeight={600} noWrap>
            {displayName}
          </Typography>
          {!isGroup && otherUserId ? (
            <DmStatusLabel userId={otherUserId} />
          ) : isGroup ? (
            <Typography variant="caption" color="text.secondary" sx={{ mt: -0.5 }}>
              {conversation.participants.length} members
            </Typography>
          ) : null}
        </Box>

        <Tooltip title="Toggle conversation view">
          <IconButton size="small" onClick={onToggleMessagesDisplayMode}>
            <CompareOutlined fontSize="small" />
          </IconButton>
        </Tooltip>

        {isGroup && onToggleMembers && (
          <Tooltip title="Toggle members">
            <IconButton size="small" onClick={onToggleMembers}>
              <PeopleOutlined fontSize="small" />
            </IconButton>
          </Tooltip>
        )}

        {!isGroup ? (
          <Tooltip title="Delete conversation">
            <IconButton size="small" onClick={() => setDeleteConfirmOpen(true)} disabled={deleting}>
              <DeleteOutlineOutlined fontSize="small" />
            </IconButton>
          </Tooltip>
        ) : (
          <Tooltip title="Options">
            <IconButton size="small" onClick={(e) => setAnchorEl(e.currentTarget)}>
              <MoreVertOutlined fontSize="small" />
            </IconButton>
          </Tooltip>
        )}
      </Box >

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={() => setAnchorEl(null)}
        slotProps={{ paper: { sx: { minWidth: 180 } } }}
      >
        {isAdminOrOwner && isGroup && (
          <MenuItem onClick={() => { setAnchorEl(null); setInviteOpen(true); }}>
            Ivite peopnle
          </MenuItem>
        )}
        {isAdminOrOwner && isGroup && (
          <MenuItem onClick={() => { setAnchorEl(null); setEditGroupOpen(true); }}>
            Edit group
          </MenuItem>
        )}
        {isGroup && (
          <MenuItem onClick={handleLeaveClick} sx={{ color: 'error.main' }}>
            Leave
          </MenuItem>
        )}
      </Menu>

      {/* DM delete confirmation */}
      <Dialog open={deleteConfirmOpen} onClose={() => setDeleteConfirmOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>Delete conversation?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            This conversation will be removed from your view. The other person will still have access to the chat history.
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setDeleteConfirmOpen(false)} color="inherit" variant="outlined" size="small">
            Cancel
          </Button>
          <Button onClick={doDelete} color="error" variant="contained" size="small" disableElevation>
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      {/* Owner leave warning */}
      <Dialog open={leaveWarningOpen} onClose={() => setLeaveWarningOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>Leave group?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            You are the owner of this group. If you leave, the group will remain without an owner.
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setLeaveWarningOpen(false)} color="inherit" variant="outlined" size="small">
            Cancel
          </Button>
          <Button onClick={doLeave} color="error" variant="contained" size="small">
            Leave anyway
          </Button>
        </DialogActions>
      </Dialog>

      {
        isGroup && (
          <InviteParticipantsDialog
            open={inviteOpen}
            conversation={conversation}
            onClose={() => setInviteOpen(false)}
          />
        )
      }

      {
        isGroup && (
          <EditGroupDialog
            open={editGroupOpen}
            conversation={conversation}
            onClose={() => setEditGroupOpen(false)}
          />
        )
      }
    </>
  );
}
