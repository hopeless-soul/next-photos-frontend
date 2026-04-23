'use client';

import { useState } from 'react';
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
import GroupOutlined from '@mui/icons-material/GroupOutlined';
import PeopleOutlined from '@mui/icons-material/PeopleOutlined';
import type { Conversation, User } from '@/lib/chat/chat.types';

interface Props {
  conversation: Conversation;
  currentUser: User;
  onToggleMembers?: () => void;
}

function getInitials(name: string): string {
  return name.split(' ').slice(0, 2).map((w) => w[0]?.toUpperCase() ?? '').join('');
}

export default function ConversationHeader({ conversation, currentUser, onToggleMembers }: Props) {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [leaveWarningOpen, setLeaveWarningOpen] = useState(false);

  const myRole = conversation.participants.find((p) => p.userId === currentUser.id)?.role;
  const isAdminOrOwner = myRole === 'OWNER' || myRole === 'ADMIN';
  const isGroup = conversation.type === 'group';

  let displayName = '';
  let otherUserId: string | null = null;

  if (!isGroup) {
    const other = conversation.participants.filter((p) => p.userId !== currentUser.id)[0];
    displayName = other?.user?.username ?? 'Unknown';
    otherUserId = other?.userId ?? null;
  } else {
    displayName = conversation.name ?? 'Unnamed group';
  }

  function doLeave() {
    setLeaveWarningOpen(false);
    setAnchorEl(null);
    // TODO: replace with your API hook — call leave conversation API here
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
        {/* Avatar */}
        <Box sx={{ position: 'relative', display: 'inline-flex', flexShrink: 0 }}>
          <Avatar sx={{ width: 32, height: 32, bgcolor: 'primary.main', fontSize: '0.75rem', fontWeight: 600 }}>
            {isGroup ? <GroupOutlined sx={{ fontSize: 16 }} /> : getInitials(displayName)}
          </Avatar>
        </Box>

        {/* Name + status */}
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography variant="body2" fontWeight={600} noWrap>
            {displayName}
          </Typography>
          {!isGroup && otherUserId ? (
            <Typography variant="caption" color="text.secondary">
              Offline
            </Typography>
          ) : isGroup ? (
            <Typography variant="caption" color="text.secondary">
              {conversation.participants.length} members
            </Typography>
          ) : null}
        </Box>

        {/* Members panel toggle (group only) */}
        {isGroup && onToggleMembers && (
          <Tooltip title="Toggle members">
            <IconButton size="small" onClick={onToggleMembers}>
              <PeopleOutlined fontSize="small" />
            </IconButton>
          </Tooltip>
        )}

        {/* Options menu */}
        <Tooltip title="Options">
          <IconButton size="small" onClick={(e) => setAnchorEl(e.currentTarget)}>
            <MoreVertOutlined fontSize="small" />
          </IconButton>
        </Tooltip>
      </Box>

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={() => setAnchorEl(null)}
        slotProps={{ paper: { sx: { minWidth: 180 } } }}
      >
        <MenuItem onClick={() => { setAnchorEl(null); /* TODO: open members dialog */ }}>
          View members
        </MenuItem>
        {isAdminOrOwner && isGroup && (
          <MenuItem onClick={() => { setAnchorEl(null); /* TODO: open invite dialog */ }}>
            Invite people
          </MenuItem>
        )}
        {isAdminOrOwner && isGroup && (
          <MenuItem onClick={() => { setAnchorEl(null); /* TODO: open edit group dialog */ }}>
            Edit group
          </MenuItem>
        )}
        {isGroup && (
          <MenuItem onClick={handleLeaveClick} sx={{ color: 'error.main' }}>
            Leave
          </MenuItem>
        )}
      </Menu>

      {/* Owner leave warning dialog */}
      <Dialog open={leaveWarningOpen} onClose={() => setLeaveWarningOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>Leave group?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            You are the owner of this group. If you leave, ownership will not be transferred and the group will remain without an owner.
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
    </>
  );
}
