'use client';

import { useState, useEffect } from 'react';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Button from '@mui/material/Button';
import Autocomplete from '@mui/material/Autocomplete';
import TextField from '@mui/material/TextField';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import CircularProgress from '@mui/material/CircularProgress';
import { useChatStore } from '@/store/chat.store';
import { inviteParticipants } from '@/lib/api/chat.api';
import { usersApi } from '@/lib/api/users.api';
import type { Conversation } from '@/lib/chat/chat.types';
import type { User } from '@/lib/api/users.api';

interface Props {
  open: boolean;
  conversation: Conversation;
  onClose: () => void;
}

export default function InviteParticipantsDialog({ open, conversation, onClose }: Props) {
  const setError = useChatStore((s) => s.setError);

  const [users, setUsers] = useState<User[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [selected, setSelected] = useState<User[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const existingIds = new Set(conversation.participants.map((p) => p.userId));

  useEffect(() => {
    if (!open) return;
    setLoadingUsers(true);
    usersApi.getAll()
      .then((all) => setUsers(all.filter((u) => !existingIds.has(u.id))))
      .catch(() => setError('Failed to load users.'))
      .finally(() => setLoadingUsers(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  function handleClose() {
    setSelected([]);
    onClose();
  }

  async function handleInvite() {
    if (selected.length === 0) return;
    setSubmitting(true);
    try {
      await inviteParticipants(conversation.id, selected.map((u) => u.id));
      // Store update comes via socket conversation.participant_added
      handleClose();
    } catch {
      setError('Failed to invite participants.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="xs" fullWidth>
      <DialogTitle sx={{ fontWeight: 700 }}>Invite People</DialogTitle>
      <DialogContent sx={{ pt: 2 }}>
        <Autocomplete
          multiple
          options={users}
          loading={loadingUsers}
          value={selected}
          onChange={(_, v) => setSelected(v)}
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
              label="Search users"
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
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={handleClose} color="inherit" variant="outlined" size="small">
          Cancel
        </Button>
        <Button
          onClick={handleInvite}
          variant="contained"
          size="small"
          disabled={selected.length === 0 || submitting}
        >
          {submitting ? <CircularProgress size={16} /> : 'Invite'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
