'use client';

import { useState, useCallback } from 'react';
import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import SendOutlined from '@mui/icons-material/SendOutlined';
import ReplyPreview from './ReplyPreview';
import type { Message } from '@/lib/chat/chat.types';

interface Props {
  conversationId: string;
  replyingTo: Message | null;
  onClearReply: () => void;
}

export default function MessageInput({ conversationId: _conversationId, replyingTo, onClearReply }: Props) {
  const [content, setContent] = useState('');

  const send = useCallback(() => {
    const text = content.trim();
    if (!text) return;
    setContent('');
    onClearReply();
    // TODO: replace with your API hook — call send message API here
  }, [content, onClearReply]);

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
      {/* Reply strip */}
      {replyingTo && (
        <Box sx={{ mb: 1 }}>
          <ReplyPreview
            authorName={replyAuthor}
            content={replyingTo.content}
            onDismiss={onClearReply}
          />
        </Box>
      )}

      {/* Input row */}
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
          slotProps={{ input: { disableUnderline: true } }}
          sx={{ flex: 1 }}
        />
        <Tooltip title="Send (Enter)">
          <span>
            <IconButton
              color="primary"
              onClick={send}
              disabled={!content.trim()}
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
