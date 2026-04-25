'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import CircularProgress from '@mui/material/CircularProgress';
import Autocomplete from '@mui/material/Autocomplete';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Avatar from '@mui/material/Avatar';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import { useChatStore } from '@/store/chat.store';
import { inviteParticipants, getConversation } from '@/lib/api/chat.api';
import { usersApi, type User } from '@/lib/api/users.api';
import type { Conversation } from '@/lib/chat/chat.types';

interface Props {
  open: boolean;
  conversation: Conversation;
  onClose: () => void;
}

export default function InviteParticipantsDialog({ open, conversation, onClose }: Props) {
  const setError = useChatStore((s) => s.setError);
  const upsertConversation = useChatStore((s) => s.upsertConversation);

  const [mode, setMode] = useState<'username' | 'uuid'>('username');
  const [inputValue, setInputValue] = useState('');
  const [searchResults, setSearchResults] = useState<User[]>([]);
  const [searching, setSearching] = useState(false);
  const [selected, setSelected] = useState<User | null>(null);

  const [uuidInput, setUuidInput] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const existingIds = new Set(conversation.participants.map((p) => p.userId));

  const runSearch = useCallback((q: string) => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (q.length < 2) { setSearchResults([]); return; }
    debounceRef.current = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await usersApi.search(q);
        setSearchResults(res.filter((u) => !existingIds.has(u.id)));
      } catch {
        setSearchResults([]);
      } finally {
        setSearching(false);
      }
    }, 300);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conversation.id]);

  useEffect(() => {
    if (mode === 'username') runSearch(inputValue);
  }, [inputValue, mode, runSearch]);

  function handleClose() {
    setMode('username');
    setInputValue('');
    setSearchResults([]);
    setSelected(null);
    setUuidInput('');
    onClose();
  }

  async function handleInvite() {
    const userId = mode === 'uuid' ? uuidInput.trim() : selected?.id;
    if (!userId) return;
    setSubmitting(true);
    try {
      await inviteParticipants(conversation.id, [userId]);
      getConversation(conversation.id).then(upsertConversation).catch(() => {});
      handleClose();
    } catch {
      setError('Failed to invite participant.');
    } finally {
      setSubmitting(false);
    }
  }

  const canSubmit = !submitting && (mode === 'uuid' ? !!uuidInput.trim() : !!selected);

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="xs" fullWidth>
      <DialogTitle sx={{ fontWeight: 700 }}>Add Member</DialogTitle>
      <DialogContent sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
        <ToggleButtonGroup
          value={mode}
          exclusive
          size="small"
          onChange={(_, v) => { if (v) { setMode(v); setSelected(null); setInputValue(''); setUuidInput(''); setSearchResults([]); } }}
          sx={{ alignSelf: 'flex-start' }}
        >
          <ToggleButton value="username" sx={{ fontSize: '0.7rem', py: 0.5, px: 1.5 }}>Username</ToggleButton>
          <ToggleButton value="uuid" sx={{ fontSize: '0.7rem', py: 0.5, px: 1.5 }}>User ID</ToggleButton>
        </ToggleButtonGroup>

        {mode === 'username' ? (
          <Autocomplete
            options={searchResults}
            loading={searching}
            value={selected}
            inputValue={inputValue}
            onInputChange={(_, v) => setInputValue(v)}
            onChange={(_, v) => setSelected(v)}
            getOptionLabel={(u) => u.username}
            isOptionEqualToValue={(a, b) => a.id === b.id}
            filterOptions={(x) => x}
            noOptionsText={inputValue.length < 2 ? 'Type at least 2 characters' : 'No users found'}
            renderOption={(props, u) => (
              <Box component="li" {...props} sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                <Avatar sx={{ width: 24, height: 24, fontSize: '0.65rem' }}>{u.username.slice(0, 2).toUpperCase()}</Avatar>
                <Typography variant="body2">{u.username}</Typography>
              </Box>
            )}
            renderInput={(params) => (
              <TextField
                {...params}
                autoFocus
                size="small"
                label="Search by username"
                slotProps={{
                  input: {
                    ...params.InputProps,
                    endAdornment: (
                      <>
                        {searching && <CircularProgress size={16} />}
                        {params.InputProps.endAdornment}
                      </>
                    ),
                  },
                }}
              />
            )}
          />
        ) : (
          <TextField
            autoFocus
            fullWidth
            size="small"
            label="User ID"
            placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
            value={uuidInput}
            onChange={(e) => setUuidInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') handleInvite(); }}
          />
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={handleClose} color="inherit" variant="outlined" size="small">Cancel</Button>
        <Button onClick={handleInvite} variant="contained" size="small" disabled={!canSubmit}>
          {submitting ? <CircularProgress size={16} /> : 'Add'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
