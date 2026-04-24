'use client';

import { useState } from 'react';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import CircularProgress from '@mui/material/CircularProgress';
import { useChatStore } from '@/store/chat.store';
import { inviteParticipants } from '@/lib/api/chat.api';
import type { Conversation } from '@/lib/chat/chat.types';

interface Props {
  open: boolean;
  conversation: Conversation;
  onClose: () => void;
}

export default function InviteParticipantsDialog({ open, conversation, onClose }: Props) {
  const setError = useChatStore((s) => s.setError);

  const [uuid, setUuid] = useState('');
  const [submitting, setSubmitting] = useState(false);

  function handleClose() {
    setUuid('');
    onClose();
  }

  async function handleInvite() {
    const trimmed = uuid.trim();
    if (!trimmed) return;
    setSubmitting(true);
    try {
      await inviteParticipants(conversation.id, [trimmed]);
      handleClose();
    } catch {
      setError('Failed to invite participant.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="xs" fullWidth>
      <DialogTitle sx={{ fontWeight: 700 }}>Add Member</DialogTitle>
      <DialogContent sx={{ pt: 2 }}>
        <TextField
          autoFocus
          fullWidth
          size="small"
          label="User UUID"
          placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
          value={uuid}
          onChange={(e) => setUuid(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') handleInvite(); }}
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
          disabled={!uuid.trim() || submitting}
        >
          {submitting ? <CircularProgress size={16} /> : 'Add'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
