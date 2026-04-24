'use client';

import { useState, useEffect } from 'react';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import { useChatStore } from '@/store/chat.store';
import { updateConversation } from '@/lib/api/chat.api';
import type { Conversation } from '@/lib/chat/chat.types';

interface Props {
  open: boolean;
  conversation: Conversation;
  onClose: () => void;
}

export default function EditGroupDialog({ open, conversation, onClose }: Props) {
  const upsertConversation = useChatStore((s) => s.upsertConversation);
  const setError = useChatStore((s) => s.setError);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      setName(conversation.name ?? '');
      setDescription(conversation.description ?? '');
    }
  }, [open, conversation]);

  function handleClose() {
    onClose();
  }

  async function handleSave() {
    const trimmedName = name.trim();
    if (!trimmedName) return;
    setSubmitting(true);
    try {
      const updated = await updateConversation(conversation.id, {
        name: trimmedName,
        description: description.trim() || undefined,
      });
      upsertConversation(updated);
      handleClose();
    } catch {
      setError('Failed to update group.');
    } finally {
      setSubmitting(false);
    }
  }

  const hasChanges =
    name.trim() !== (conversation.name ?? '') ||
    description.trim() !== (conversation.description ?? '');

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="xs" fullWidth>
      <DialogTitle sx={{ fontWeight: 700 }}>Edit Group</DialogTitle>
      <DialogContent sx={{ pt: 2 }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <TextField
            label="Group name"
            size="small"
            fullWidth
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            inputProps={{ maxLength: 100 }}
          />
          <TextField
            label="Description (optional)"
            size="small"
            fullWidth
            multiline
            maxRows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            inputProps={{ maxLength: 500 }}
          />
        </Box>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={handleClose} color="inherit" variant="outlined" size="small">
          Cancel
        </Button>
        <Button
          onClick={handleSave}
          variant="contained"
          size="small"
          disabled={!name.trim() || !hasChanges || submitting}
        >
          {submitting ? <CircularProgress size={16} /> : 'Save'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
