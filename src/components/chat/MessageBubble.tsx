'use client';

import { useState } from 'react';
import Box from '@mui/material/Box';
import Avatar from '@mui/material/Avatar';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import ReplyOutlined from '@mui/icons-material/ReplyOutlined';
import EditOutlined from '@mui/icons-material/EditOutlined';
import DeleteOutlined from '@mui/icons-material/DeleteOutlined';
import NextLink from 'next/link';
import { formatMessageTime } from '@/lib/chat/chat-time';
import ReplyPreview from './ReplyPreview';
import type { Message } from '@/lib/chat/chat.types';
import { useChatStore } from '@/store/chat.store';
import { editMessage, deleteMessage } from '@/lib/api/chat.api';
import UserAvatar from '../UserAvatar';

interface Props {
  message: Message;
  conversationId: string;
  isOwn: boolean;
  showAvatar: boolean;
  showAuthor: boolean;
  isGroup: boolean;
  canDeleteOthers: boolean;
  onReply: (msg: Message) => void;
  authorMap: Record<string, string>;
}

const AVATAR_COLORS = [
  '#5C6BC0', '#42A5F5', '#26A69A', '#66BB6A',
  '#FFA726', '#EF5350', '#AB47BC', '#26C6DA',
  '#EC407A', '#8D6E63',
];

function getAvatarColor(name: string): string {
  let h = 0;
  for (let i = 0; i < name.length; i++) {
    h = name.charCodeAt(i) + ((h << 5) - h);
  }
  return AVATAR_COLORS[Math.abs(h) % AVATAR_COLORS.length];
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return name.slice(0, 2).toUpperCase();
}

const AVATAR_SIZE = 34;
const ROW_GAP = 6;

export default function MessageBubble({
  message,
  conversationId,
  isOwn,
  showAvatar,
  showAuthor,
  isGroup,
  canDeleteOthers,
  onReply,
  authorMap,
}: Props) {
  const [hovered, setHovered] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editContent, setEditContent] = useState(message.content ?? '');

  const updateMessage = useChatStore((s) => s.updateMessage);
  const softDeleteMessage = useChatStore((s) => s.softDeleteMessage);
  const setError = useChatStore((s) => s.setError);

  const isDeleted = Boolean(message.deletedAt);
  const avatarColor = getAvatarColor(message.author.username);
  const bubbleIndent = AVATAR_SIZE + ROW_GAP + 5;

  const messagesDisplayMode = useChatStore((s) => s.messagesDisplayMode); // 'right-side' | 'left-side'

  async function handleEdit() {
    const trimmed = editContent.trim();
    if (!trimmed || trimmed === (message.content ?? '')) {
      setEditing(false);
      return;
    }
    try {
      const updated = await editMessage(conversationId, message.id, trimmed);
      updateMessage(conversationId, updated);
    } catch {
      setError('Failed to edit message.');
    }
    setEditing(false);
  }

  async function handleDelete() {
    try {
      await deleteMessage(conversationId, message.id);
      softDeleteMessage(conversationId, message.id);
    } catch {
      setError('Failed to delete message.');
    }
  }  

  return (
    <Box
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems:  (isOwn && messagesDisplayMode === 'right-side') ? 'flex-end' : 'flex-start',
        px: 2,
        py: 0.2,
        // mb: showAvatar ? 0.2 : -2,
      }}
    >
      {isGroup && showAuthor && (!isOwn || messagesDisplayMode === 'left-side') && !isDeleted && (
        <Typography
          variant="caption"
          fontWeight={700}
          sx={{
            color: avatarColor,
            mb: 0.25,
            pl: `${bubbleIndent}px`,
          }}
        >
          {message.author.username}
        </Typography>
      )}

      <Box
        sx={{
          display: 'flex',
          flexDirection: (isOwn && messagesDisplayMode === 'right-side') ? 'row-reverse' : 'row',
          alignItems: 'center',
          gap: `${ROW_GAP}px`,
          maxWidth: '68%',
          position: 'relative',
        }}
      >
        {/* Avatar slot */}
        <Box sx={
          { width: (isOwn && messagesDisplayMode === 'right-side') ? 0 : AVATAR_SIZE, flexShrink: 0, alignSelf: 'flex-end' }}>
          {(!isOwn || messagesDisplayMode === 'left-side') && (
            <UserAvatar
              username={message.author.username}
              avatarUrl={message.author.avatarUrl}
              size={AVATAR_SIZE}
              fontSize={'0.7rem'}
              fontWeight={700}
              bgcolor={avatarColor}
            />
          )}
        </Box>

        {/* Bubble area */}
        {editing ? (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5, width: 280 }}>
            <TextField
              variant="outlined"
              size="small"
              fullWidth
              multiline
              maxRows={6}
              value={editContent}
              onChange={(e) => setEditContent(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleEdit();
                }
                if (e.key === 'Escape') {
                  setEditing(false);
                  setEditContent(message.content ?? '');
                }
              }}
              autoFocus
            />
            <Box sx={{ display: 'flex', gap: 0.5 }}>
              <Button size="small" variant="contained" onClick={handleEdit}>
                Save
              </Button>
              <Button
                size="small"
                variant="outlined"
                color="inherit"
                onClick={() => {
                  setEditing(false);
                  setEditContent(message.content ?? '');
                }}
              >
                Cancel
              </Button>
            </Box>
          </Box>
        ) : isDeleted ? (
          <Typography
            variant="caption"
            fontStyle="italic"
            sx={{ color: 'text.disabled', px: 0.5 }}
          >
            Message deleted
          </Typography>
        ) : (
          <Box sx={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
            {message.replyTo && (
              <Box sx={{ mb: 0.5, opacity: 0.8 }}>
                <ReplyPreview
                  authorName={message.replyTo.author.username}
                  content={message.replyTo.content}
                />
              </Box>
            )}

            {message.photoUrl && (
              <Box
                component={NextLink}
                href={`/photos/${message.photoId}`}
                sx={{
                  display: 'block',
                  mb: message.content ? 0.5 : 0,
                  borderRadius: '10px',
                  overflow: 'hidden',
                  width: 220,
                  cursor: 'pointer',
                  flexShrink: 0,
                  textDecoration: 'none',
                }}
              >
                <Box
                  component="img"
                  src={message.photoUrl}
                  alt={message.photoTitle ?? 'Photo'}
                  sx={{ width: '100%', height: 160, objectFit: 'cover', display: 'block' }}
                />
                {message.photoTitle && (
                  <Typography
                    variant="caption"
                    noWrap
                  sx={{
                      display: 'block',
                      px: 1,
                      py: 0.5,
                      bgcolor: isOwn ? 'primary.dark' : 'rgba(255,255,255,0.05)',
                      color: isOwn ? 'primary.contrastText' : 'text.secondary',
                    }}
                  >
                    {message.photoTitle}
                  </Typography>
                )}
              </Box>
            )}

            {message.content && (
              <Box
                sx={{
                  bgcolor: isOwn ? 'primary.main' : 'rgba(255,255,255,0.07)',
                  color: isOwn ? '#141414' : 'text.primary',
                  borderRadius: '12px',
                  px: 1.75,
                  py: 0.875,
                  boxShadow: isOwn
                    ? '0 2px 8px rgba(25,118,210,0.25)'
                    : '0 1px 3px rgba(0,0,0,0.25)',
                  wordBreak: 'break-word',
                  whiteSpace: 'pre-wrap',
                }}
              >
                <Typography variant="body2" sx={{ lineHeight: 1.5 }}>
                  {message.content}
                </Typography>
              </Box>
            )}
          </Box>
        )}

        {/* Hover actions */}
        {hovered && !isDeleted && !editing && (
          <Box
            sx={{
              position: 'absolute',
              // top: -32,
              bottom: -16,
              ...((isOwn && messagesDisplayMode === 'right-side')
                ? { left: -88+8 }
                : { right: isOwn ? +16-88 : -16 }),
              display: 'flex',
              alignItems: 'center',
              gap: 0.25,
              bgcolor: 'background.paper',
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: 1.5,
              px: 0.5,
              py: 0.25,
              boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
              zIndex: 1,
            }}
          >
            <Tooltip title="Reply">
              <IconButton size="small" onClick={() => onReply(message)}>
                <ReplyOutlined sx={{ fontSize: 15 }} />
              </IconButton>
            </Tooltip>
            {isOwn && (
              <Tooltip title="Edit">
                <IconButton
                  size="small"
                  onClick={() => {
                    setEditing(true);
                    setEditContent(message.content ?? '');
                  }}
                >
                  <EditOutlined sx={{ fontSize: 15 }} />
                </IconButton>
              </Tooltip>
            )}
            {(isOwn || canDeleteOthers) && (
              <Tooltip title="Delete">
                <IconButton
                  size="small"
                  onClick={handleDelete}
                  sx={{ color: 'error.main' }}
                >
                  <DeleteOutlined sx={{ fontSize: 15 }} />
                </IconButton>
              </Tooltip>
            )}
          </Box>
        )}
      </Box>

      {!isDeleted && (
        <Typography
          variant="caption"
          sx={{
            color: 'text.disabled',
            mt: 0.3,
            pl: !isOwn ? `${bubbleIndent}px` : 0,
            fontSize: '0.68rem',
            opacity: hovered ? 1 : 0,
            transition: 'opacity 0.15s',
            
          }}
        >
          {formatMessageTime(message.createdAt)}
          {message.editedAt && (
            <Box component="span" sx={{ ml: 0.5, opacity: 0.7 }}>
              · edited
            </Box>
          )}
        </Typography>
      )}
    </Box>
  );
}
