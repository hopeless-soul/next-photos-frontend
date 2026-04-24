'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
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
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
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
  const conversations = useChatStore((s) => s.conversations);
  const setError = useChatStore((s) => s.setError);

  const [tab, setTab] = useState(0);

  // ── Direct tab ──────────────────────────────────────────────────────────────
  const [searchMode, setSearchMode] = useState<'username' | 'uuid'>('username');
  const [dmTarget, setDmTarget] = useState<User | null>(null);
  const [inputValue, setInputValue] = useState('');
  const [searchResults, setSearchResults] = useState<User[]>([]);
  const [searching, setSearching] = useState(false);
  const [uuidInput, setUuidInput] = useState('');
  const [resolvedUuidUser, setResolvedUuidUser] = useState<User | null>(null);
  const [resolvingUuid, setResolvingUuid] = useState(false);

  // ── Group tab ───────────────────────────────────────────────────────────────
  const [groupName, setGroupName] = useState('');
  const [groupDesc, setGroupDesc] = useState('');
  const [groupMembers, setGroupMembers] = useState<User[]>([]);
  const [groupInputValue, setGroupInputValue] = useState('');
  const [groupSearchResults, setGroupSearchResults] = useState<User[]>([]);
  const [groupSearching, setGroupSearching] = useState(false);

  const [submitting, setSubmitting] = useState(false);

  // ── Debounced search ────────────────────────────────────────────────────────
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const searchUsers = useCallback((query: string, setter: (u: User[]) => void, loadingSetter: (b: boolean) => void) => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (query.length < 2) { setter([]); return; }
    debounceRef.current = setTimeout(async () => {
      loadingSetter(true);
      try {
        const results = await usersApi.search(query);
        setter(results.filter((u) => u.id !== currentUserId));
      } catch {
        setter([]);
      } finally {
        loadingSetter(false);
      }
    }, 300);
  }, [currentUserId]);

  useEffect(() => {
    if (tab === 0 && searchMode === 'username') {
      searchUsers(inputValue, setSearchResults, setSearching);
    }
  }, [inputValue, tab, searchMode, searchUsers]);

  useEffect(() => {
    if (tab === 1) {
      searchUsers(groupInputValue, setGroupSearchResults, setGroupSearching);
    }
  }, [groupInputValue, tab, searchUsers]);

  async function resolveUuid() {
    const id = uuidInput.trim();
    if (!id) return;
    setResolvingUuid(true);
    try {
      const user = await usersApi.getPublicProfile(id);
      setResolvedUuidUser(user);
    } catch {
      setResolvedUuidUser(null);
      setError('User not found with that ID.');
    } finally {
      setResolvingUuid(false);
    }
  }

  function reset() {
    setTab(0);
    setSearchMode('username');
    setDmTarget(null);
    setInputValue('');
    setSearchResults([]);
    setUuidInput('');
    setResolvedUuidUser(null);
    setGroupName('');
    setGroupDesc('');
    setGroupMembers([]);
    setGroupInputValue('');
    setGroupSearchResults([]);
  }

  function handleClose() {
    reset();
    onClose();
  }

  async function handleSubmit() {
    setSubmitting(true);
    try {
      if (tab === 0) {
        const target = searchMode === 'uuid' ? resolvedUuidUser : dmTarget;
        if (!target) return;

        // Deduplicate: navigate to existing DM if one exists
        const existing = conversations.find(
          (c) => c.type === 'direct' && c.participants.some((p) => p.userId === target.id),
        );
        if (existing) {
          handleClose();
          router.push(`/chat/${existing.id}`);
          return;
        }

        const conv = await createConversation({ type: 'direct', targetUserId: target.id });
        upsertConversation(conv);
        getSocket()?.emit('conversation:join', { conversationId: conv.id });
        handleClose();
        router.push(`/chat/${conv.id}`);
      } else {
        if (!groupName.trim() || groupMembers.length === 0) return;
        const conv = await createConversation({
          type: 'group',
          participants: groupMembers.map((u) => u.id),
          name: groupName.trim(),
          description: groupDesc.trim() || undefined,
        });
        upsertConversation(conv);
        getSocket()?.emit('conversation:join', { conversationId: conv.id });
        handleClose();
        router.push(`/chat/${conv.id}`);
      }
    } catch {
      setError('Failed to create conversation.');
    } finally {
      setSubmitting(false);
    }
  }

  const dmReady = tab === 0 && (
    searchMode === 'username' ? !!dmTarget : !!resolvedUuidUser
  );
  const canSubmit = (dmReady || (tab === 1 && groupName.trim().length > 0 && groupMembers.length > 0)) && !submitting;

  function renderUserOption(props: React.HTMLAttributes<HTMLLIElement>, u: User) {
    return (
      <Box component="li" {...props} sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
        <Avatar sx={{ width: 24, height: 24, fontSize: '0.65rem' }}>
          {u.username.slice(0, 2).toUpperCase()}
        </Avatar>
        <Typography variant="body2">{u.username}</Typography>
      </Box>
    );
  }

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="xs" fullWidth>
      <DialogTitle sx={{ fontWeight: 700 }}>New Conversation</DialogTitle>

      <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ px: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
        <Tab label="Direct Message" />
        <Tab label="Group" />
      </Tabs>

      <DialogContent sx={{ pt: 2 }}>
        {tab === 0 ? (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
            <ToggleButtonGroup
              value={searchMode}
              exclusive
              size="small"
              onChange={(_, v) => { if (v) { setSearchMode(v); setDmTarget(null); setResolvedUuidUser(null); setInputValue(''); setUuidInput(''); } }}
              sx={{ alignSelf: 'flex-start' }}
            >
              <ToggleButton value="username" sx={{ fontSize: '0.7rem', py: 0.5, px: 1.5 }}>Username</ToggleButton>
              <ToggleButton value="uuid" sx={{ fontSize: '0.7rem', py: 0.5, px: 1.5 }}>User ID</ToggleButton>
            </ToggleButtonGroup>

            {searchMode === 'username' ? (
              <Autocomplete
                options={searchResults}
                loading={searching}
                value={dmTarget}
                inputValue={inputValue}
                onInputChange={(_, v) => setInputValue(v)}
                onChange={(_, v) => setDmTarget(v)}
                getOptionLabel={(u) => u.username}
                isOptionEqualToValue={(a, b) => a.id === b.id}
                filterOptions={(x) => x}
                noOptionsText={inputValue.length < 2 ? 'Type at least 2 characters' : 'No users found'}
                renderOption={renderUserOption}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Search by username"
                    size="small"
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
              <Box sx={{ display: 'flex', gap: 1 }}>
                <TextField
                  label="User ID"
                  size="small"
                  fullWidth
                  placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
                  value={uuidInput}
                  onChange={(e) => { setUuidInput(e.target.value); setResolvedUuidUser(null); }}
                  onKeyDown={(e) => { if (e.key === 'Enter') resolveUuid(); }}
                />
                <Button size="small" variant="outlined" onClick={resolveUuid} disabled={!uuidInput.trim() || resolvingUuid} sx={{ whiteSpace: 'nowrap', minWidth: 64 }}>
                  {resolvingUuid ? <CircularProgress size={16} /> : 'Find'}
                </Button>
              </Box>
            )}

            {resolvedUuidUser && (
              <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', p: 1, border: '1px solid', borderColor: 'divider', borderRadius: 1 }}>
                <Avatar sx={{ width: 28, height: 28, fontSize: '0.7rem' }}>{resolvedUuidUser.username.slice(0, 2).toUpperCase()}</Avatar>
                <Typography variant="body2">{resolvedUuidUser.username}</Typography>
              </Box>
            )}
          </Box>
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
              options={groupSearchResults}
              loading={groupSearching}
              value={groupMembers}
              inputValue={groupInputValue}
              onInputChange={(_, v) => setGroupInputValue(v)}
              onChange={(_, v) => setGroupMembers(v)}
              getOptionLabel={(u) => u.username}
              isOptionEqualToValue={(a, b) => a.id === b.id}
              filterOptions={(x) => x}
              noOptionsText={groupInputValue.length < 2 ? 'Type at least 2 characters' : 'No users found'}
              renderOption={renderUserOption}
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
                          {groupSearching && <CircularProgress size={16} />}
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
        <Button onClick={handleClose} color="inherit" variant="outlined" size="small">Cancel</Button>
        <Button onClick={handleSubmit} variant="contained" size="small" disabled={!canSubmit}>
          {submitting ? <CircularProgress size={16} /> : 'Create'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
