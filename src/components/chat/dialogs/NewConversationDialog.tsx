'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Button from '@mui/material/Button';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import Autocomplete from '@mui/material/Autocomplete';
import Avatar from '@mui/material/Avatar';
import Typography from '@mui/material/Typography';
import CircularProgress from '@mui/material/CircularProgress';
import { useChatStore } from '@/store/chat.store';
import { createConversation } from '@/lib/api/chat.api';
import { usersApi } from '@/lib/api/users.api';
import { getSocket } from '@/lib/socket/socket';
import type { User } from '@/lib/api/users.api';

interface Props {
  open: boolean;
  onClose: () => void;
  currentUserId: string;
}

export default function NewConversationDialog({ open, onClose, currentUserId }: Props) {
  const router = useRouter();
  const upsertConversation = useChatStore((s) => s.upsertConversation);
  const setError = useChatStore((s) => s.setError);

  const [tab, setTab] = useState(0);
  const [users, setUsers] = useState<User[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);

  // Direct tab
  const [dmTarget, setDmTarget] = useState<User | null>(null);

  // Group tab
  const [groupName, setGroupName] = useState('');
  const [groupDesc, setGroupDesc] = useState('');
  const [groupMembers, setGroupMembers] = useState<User[]>([]);

  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    setLoadingUsers(true);
    usersApi.getAll()
      .then((all) => setUsers(all.filter((u) => u.id !== currentUserId)))
      .catch(() => setError('Failed to load users.'))
      .finally(() => setLoadingUsers(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  function reset() {
    setTab(0);
    setDmTarget(null);
    setGroupName('');
    setGroupDesc('');
    setGroupMembers([]);
  }

  function handleClose() {
    reset();
    onClose();
  }

  async function handleSubmit() {
    setSubmitting(true);
    try {
      let conv;
      if (tab === 0) {
        if (!dmTarget) return;
        conv = await createConversation({ type: 'direct', targetUserId: dmTarget.id });
      } else {
        if (!groupName.trim() || groupMembers.length === 0) return;
        conv = await createConversation({
          type: 'group',
          participants: groupMembers.map((u) => u.id),
          name: groupName.trim(),
          description: groupDesc.trim() || undefined,
        });
      }
      upsertConversation(conv);
      const socket = getSocket();
      if (socket?.connected) {
        socket.emit('conversation:join', { conversationId: conv.id });
      }
      handleClose();
      router.push(`/chat/${conv.id}`);
    } catch {
      setError('Failed to create conversation.');
    } finally {
      setSubmitting(false);
    }
  }

  const canSubmit = tab === 0
    ? !!dmTarget && !submitting
    : groupName.trim().length > 0 && groupMembers.length > 0 && !submitting;

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="xs" fullWidth>
      <DialogTitle sx={{ fontWeight: 700 }}>New Conversation</DialogTitle>

      <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ px: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
        <Tab label="Direct Message" />
        <Tab label="Group" />
      </Tabs>

      <DialogContent sx={{ pt: 2 }}>
        {tab === 0 ? (
          <Autocomplete
            options={users}
            loading={loadingUsers}
            value={dmTarget}
            onChange={(_, v) => setDmTarget(v)}
            getOptionLabel={(u) => u.username}
            isOptionEqualToValue={(a, b) => a.id === b.id}
            renderOption={(props, u) => (
              <Box component="li" {...props} sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                <Avatar sx={{ width: 24, height: 24, fontSize: '0.65rem' }}>
                  {u.username.slice(0, 2).toUpperCase()}
                </Avatar>
                <Typography variant="body2">{u.username}</Typography>
              </Box>
            )}
            renderInput={(params) => (
              <TextField
                {...params}
                label="Find user"
                size="small"
                slotProps={{
                  input: {
                    ...params.InputProps,
                    endAdornment: (
                      <>
                        {loadingUsers && <CircularProgress size={16} />}
                        {params.InputProps.endAdornment}
                      </>
                    ),
                  },
                }}
              />
            )}
          />
        ) : (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <TextField
              label="Group name"
              size="small"
              fullWidth
              required
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
              inputProps={{ maxLength: 100 }}
            />
            <TextField
              label="Description (optional)"
              size="small"
              fullWidth
              multiline
              maxRows={3}
              value={groupDesc}
              onChange={(e) => setGroupDesc(e.target.value)}
              inputProps={{ maxLength: 500 }}
            />
            <Autocomplete
              multiple
              options={users}
              loading={loadingUsers}
              value={groupMembers}
              onChange={(_, v) => setGroupMembers(v)}
              getOptionLabel={(u) => u.username}
              isOptionEqualToValue={(a, b) => a.id === b.id}
              renderOption={(props, u) => (
                <Box component="li" {...props} sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                  <Avatar sx={{ width: 24, height: 24, fontSize: '0.65rem' }}>
                    {u.username.slice(0, 2).toUpperCase()}
                  </Avatar>
                  <Typography variant="body2">{u.username}</Typography>
                </Box>
              )}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Add members"
                  size="small"
                  slotProps={{
                    input: {
                      ...params.InputProps,
                      endAdornment: (
                        <>
                          {loadingUsers && <CircularProgress size={16} />}
                          {params.InputProps.endAdornment}
                        </>
                      ),
                    },
                  }}
                />
              )}
            />
          </Box>
        )}
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={handleClose} color="inherit" variant="outlined" size="small">
          Cancel
        </Button>
        <Button
          onClick={handleSubmit}
          variant="contained"
          size="small"
          disabled={!canSubmit}
        >
          {submitting ? <CircularProgress size={16} /> : 'Create'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
