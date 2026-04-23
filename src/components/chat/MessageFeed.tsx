'use client';

import { useRef, useMemo, useState } from 'react';
import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';
import Chip from '@mui/material/Chip';
import Skeleton from '@mui/material/Skeleton';
import { formatDateSeparator, isSameDay, withinGroupWindow } from '@/lib/chat/chat-time';
import MessageBubble from './MessageBubble';
import type { Message, Conversation } from '@/lib/chat/chat.types';
import { useAuthStore } from '@/store/auth.store';

interface Props {
  conversation: Conversation;
  onReply?: (msg: Message) => void;
}

type Row = {
  message: Message;
  isOwn: boolean;
  isLastInGroup: boolean;
  isFirstInGroup: boolean;
  showDateSep: boolean;
};

function sortAscending(messages: Message[]) {
  return [...messages].sort(
    (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
  );
}

function authorId(msg: Message): string {
  return msg.authorId ?? msg.author.id;
}

function buildRows(messages: Message[], currentUserId: string): Row[] {
  const sorted = sortAscending(messages);
  const rows: Row[] = [];

  for (let i = 0; i < sorted.length; i++) {
    const msg = sorted[i];
    const prev = sorted[i - 1];
    const next = sorted[i + 1];

    const isOwn = authorId(msg) === currentUserId;
    const showDateSep = !prev || !isSameDay(prev.createdAt, msg.createdAt);

    const samePrev =
      !!prev &&
      authorId(prev) === authorId(msg) &&
      withinGroupWindow(prev.createdAt, msg.createdAt) &&
      isSameDay(prev.createdAt, msg.createdAt);

    const sameNext =
      !!next &&
      authorId(next) === authorId(msg) &&
      withinGroupWindow(msg.createdAt, next.createdAt) &&
      isSameDay(msg.createdAt, next.createdAt);

    rows.push({
      message: msg,
      isOwn,
      isFirstInGroup: !samePrev,
      isLastInGroup: !sameNext,
      showDateSep,
    });
  }

  return rows;
}

function MessageFeedSkeleton() {
  return (
    <Box sx={{ flex: 1, p: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <Skeleton variant="circular" width={34} height={34} />
        <Skeleton variant="rectangular" width="45%" height={36} sx={{ borderRadius: 2 }} />
      </Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <Skeleton variant="circular" width={34} height={34} />
        <Skeleton variant="rectangular" width="60%" height={36} sx={{ borderRadius: 2 }} />
      </Box>
      <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
        <Skeleton variant="rectangular" width="40%" height={36} sx={{ borderRadius: 2 }} />
      </Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <Skeleton variant="circular" width={34} height={34} />
        <Skeleton variant="rectangular" width="55%" height={36} sx={{ borderRadius: 2 }} />
      </Box>
      <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
        <Skeleton variant="rectangular" width="35%" height={36} sx={{ borderRadius: 2 }} />
      </Box>
    </Box>
  );
}

export default function MessageFeed({ conversation, onReply }: Props) {
  // TODO: replace with your API hook — fetch messages for conversation.id
  const [loading] = useState(true);
  const [messages] = useState<Message[]>([]);

  const currentUserId = useAuthStore.getState().user?.id ?? '';

  const feedRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  const isGroup = conversation.type === 'group';

  const myRole = conversation.participants.find(
    (p) => p.userId === currentUserId
  )?.role;
  const isAdminOrOwner = myRole === 'OWNER' || myRole === 'ADMIN';

  const authorMap = useMemo(() => {
    const map: Record<string, string> = {};
    for (const p of conversation.participants) {
      map[p.userId] = p.user?.username ?? 'Unknown';
    }
    for (const m of messages) {
      map[m.author.id] = m.author.username;
    }
    return map;
  }, [conversation.participants, messages]);

  const rows = useMemo(
    () => (currentUserId ? buildRows(messages, currentUserId) : []),
    [messages, currentUserId]
  );

  if (loading) {
    return <MessageFeedSkeleton />;
  }

  return (
    <Box
      ref={feedRef}
      sx={{
        flex: 1,
        overflowY: 'auto',
        display: 'flex',
        flexDirection: 'column',
        py: 1.5,
      }}
    >
      {rows.map(({ message, isOwn, isLastInGroup, isFirstInGroup, showDateSep }) => (
        <Box key={message.id}>
          {showDateSep && (
            <Box sx={{ display: 'flex', alignItems: 'center', px: 2, py: 1 }}>
              <Divider sx={{ flex: 1 }} />
              <Chip
                label={formatDateSeparator(message.createdAt)}
                size="small"
                sx={{ mx: 1 }}
              />
              <Divider sx={{ flex: 1 }} />
            </Box>
          )}

          <MessageBubble
            message={message}
            isOwn={isOwn}
            showAvatar={!isOwn && isLastInGroup}
            showAuthor={isGroup && isFirstInGroup}
            isGroup={isGroup}
            canDeleteOthers={isGroup && isAdminOrOwner}
            onReply={onReply ?? (() => {})}
            authorMap={authorMap}
          />
        </Box>
      ))}

      <div ref={bottomRef} />
    </Box>
  );
}
