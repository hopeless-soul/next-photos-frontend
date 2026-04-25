'use client';

import { useState, useEffect } from 'react';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Avatar from '@mui/material/Avatar';
import CircularProgress from '@mui/material/CircularProgress';
import IconButton from '@mui/material/IconButton';
import CloseOutlined from '@mui/icons-material/CloseOutlined';
import GroupOutlined from '@mui/icons-material/GroupOutlined';
import { useChatStore } from '@/store/chat.store';
import { useAuthStore } from '@/store/auth.store';
import { sendMessage, getConversations } from '@/lib/api/chat.api';
import type { Conversation, ConversationParticipant } from '@/lib/chat/chat.types';
import UserAvatar from '@/components/UserAvatar';

interface Props {
  open: boolean;
  onClose: () => void;
  photoId: string;
  photoUrl: string;
  photoTitle?: string | null;
}

function getOtherParty(conv: Conversation, currentUserId: string): ConversationParticipant | null {
  if (conv.type !== 'direct') return null;
  return conv.participants.find((p) => p.user.id !== currentUserId) ?? null;
}

function convDisplayName(conv: Conversation, currentUserId: string): string {
  if (conv.type === 'group') return conv.name ?? 'Group';
  const other = getOtherParty(conv, currentUserId);
  return other?.user?.username ?? 'Direct message';
}

export default function SendPhotoDialog({ open, onClose, photoId, photoUrl, photoTitle }: Props) {
  const conversations = useChatStore((s) => s.conversations);
  const setConversations = useChatStore((s) => s.setConversations);
  const setNotification = useChatStore((s) => s.setNotification);
  const currentUserId = useAuthStore((s) => s.user?.id ?? '');

  const [selected, setSelected] = useState<string | null>(null);
  const [optionalMsg, setOptionalMsg] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  // Fetch conversations if store is empty (user landed directly on photo page)
  useEffect(() => {
    if (open && conversations.length === 0) {
      getConversations().then(setConversations).catch(() => {});
    }
  }, [open, conversations.length, setConversations]);

  function handleClose() {
    setSelected(null);
    setOptionalMsg('');
    setSent(false);
    onClose();
  }

  async function handleSend() {
    if (!selected) return;
    setSending(true);
    try {
      await sendMessage(selected, {
        content: optionalMsg.trim() || undefined,
        photoId,
        photoUrl,
        photoTitle: photoTitle ?? undefined,
      });
      setSent(true);
      setTimeout(handleClose, 800);
    } catch {
      setNotification({ message: 'Failed to send. Please try again.', severity: 'error' });
    } finally {
      setSending(false);
    }
  }

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="xs" fullWidth>
      <DialogTitle sx={{ fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'space-between', pb: 1 }}>
        Send to...
        <IconButton size="small" onClick={handleClose}><CloseOutlined fontSize="small" /></IconButton>
      </DialogTitle>

      <DialogContent sx={{ pt: 0 }}>
        {/* Conversation picker — horizontal scroll */}
        {conversations.length === 0 ? (
          <Box sx={{ py: 3, textAlign: 'center' }}>
            <CircularProgress size={24} />
          </Box>
        ) : (
          <Box
            sx={{
              display: 'flex',
              gap: 1,
              overflowX: 'auto',
              pb: 1,
              '&::-webkit-scrollbar': { height: 4 },
              '&::-webkit-scrollbar-thumb': { bgcolor: 'divider', borderRadius: 2 },
            }}
          >
            {conversations.map((conv) => {
              const name = convDisplayName(conv, currentUserId);
              const isSelected = selected === conv.id;
              const otherParty = getOtherParty(conv, currentUserId);

              return (
                <Box
                  key={conv.id}
                  onClick={() => setSelected(conv.id)}
                  sx={{
                    flexShrink: 0,
                    width: 80,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 0.5,
                    p: 0.75,
                    borderRadius: 2,
                    cursor: 'pointer',
                    border: '2px solid',
                    borderColor: isSelected ? 'primary.main' : 'transparent',
                    bgcolor: isSelected ? 'action.selected' : 'transparent',
                    '&:hover': { bgcolor: 'action.hover' },
                    transition: 'all 0.12s',
                  }}
                >
                  {conv.type === 'direct' ? (
                    <UserAvatar
                      username={otherParty?.user?.username}
                      avatarUrl={otherParty?.user?.avatarUrl ?? null}
                      size={40}
                      fontSize={12}
                    />
                  ) : conv.avatar ? (
                    <Avatar src={conv.avatar} sx={{ width: 40, height: 40 }} />
                  ) : (
                    <Avatar sx={{ width: 40, height: 40, bgcolor: 'primary.main' }}>
                      <GroupOutlined fontSize="small" />
                    </Avatar>
                  )}
                  <Typography variant="caption" noWrap sx={{ width: '100%', textAlign: 'center', fontSize: '0.65rem' }}>
                    {name}
                  </Typography>
                </Box>
              );
            })}
          </Box>
        )}

        <TextField
          fullWidth
          size="small"
          placeholder="Add a message... (optional)"
          value={optionalMsg}
          onChange={(e) => setOptionalMsg(e.target.value)}
          multiline
          maxRows={3}
          sx={{ mt: 1.5 }}
          disabled={!selected}
        />
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={handleClose} color="inherit" variant="outlined" size="small">Cancel</Button>
        <Button
          onClick={handleSend}
          variant="contained"
          size="small"
          disabled={!selected || sending}
        >
          {sent ? 'Sent!' : sending ? <CircularProgress size={16} /> : 'Send'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
