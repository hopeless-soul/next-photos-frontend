'use client';

import { useState, useCallback } from 'react';
import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import SendOutlined from '@mui/icons-material/SendOutlined';
import ReplyPreview from './ReplyPreview';
import type { Message } from '@/lib/chat/chat.types';
import { useChatStore } from '@/store/chat.store';
import { sendMessage } from '@/lib/api/chat.api';

interface Props {
  conversationId: string;
  replyingTo: Message | null;
  onClearReply: () => void;
}

export default function MessageInput({ conversationId, replyingTo, onClearReply }: Props) {
  const [content, setContent] = useState('');
  const [disabled, setDisabled] = useState(false);

  const appendMessage = useChatStore((s) => s.appendMessage);
  const setError = useChatStore((s) => s.setError);

  const send = useCallback(async () => {
    const text = content.trim();
    if (!text || disabled) return;

    const replyId = replyingTo?.id;
    setContent('');
    onClearReply();

    try {
      const msg = await sendMessage(conversationId, text, replyId);
      appendMessage(conversationId, msg);
    } catch (err: unknown) {
      const status = (err as { response?: { status?: number } }).response?.status;
      if (status === 429) {
        setDisabled(true);
        setTimeout(() => setDisabled(false), 5000);
      } else {
        setError('Failed to send message.');
        setContent(text);
      }
    }
  }, [content, disabled, replyingTo, conversationId, appendMessage, setError, onClearReply]);

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  }

  const replyAuthor = replyingTo?.author.username ?? '';

  return (
    <Box
      sx={{
        borderTop: '1px solid',
        borderColor: 'divider',
        px: 2,
        py: 1.5,
        flexShrink: 0,
      }}
    >
      {replyingTo && (
        <Box sx={{ mb: 1 }}>
          <ReplyPreview
            authorName={replyAuthor}
            content={replyingTo.content}
            onDismiss={onClearReply}
          />
        </Box>
      )}

      <Box sx={{ display: 'flex', alignItems: 'flex-end', gap: 1 }}>
        <TextField
          variant="standard"
          fullWidth
          multiline
          maxRows={4}
          placeholder="Message…"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          slotProps={{ input: { disableUnderline: true } }}
          sx={{ flex: 1 }}
        />
        <Tooltip title={disabled ? 'Slow down…' : 'Send (Enter)'}>
          <span>
            <IconButton
              color="primary"
              onClick={send}
              disabled={!content.trim() || disabled}
              size="small"
            >
              <SendOutlined fontSize="small" />
            </IconButton>
          </span>
        </Tooltip>
      </Box>
    </Box>
  );
}
