'use client';

import { useRef, useMemo, useState, useEffect, useCallback } from 'react';
import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';
import Chip from '@mui/material/Chip';
import Skeleton from '@mui/material/Skeleton';
import KeyboardArrowDownOutlined from '@mui/icons-material/KeyboardArrowDownOutlined';
import { formatDateSeparator, isSameDay, withinGroupWindow } from '@/lib/chat/chat-time';
import MessageBubble from './MessageBubble';
import SystemMessage from './SystemMessage';
import type { Message, Conversation } from '@/lib/chat/chat.types';
import { useAuthStore } from '@/store/auth.store';
import { useChatStore, selectMessages } from '@/store/chat.store';
import { getMessages } from '@/lib/api/chat.api';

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

    // System messages are never grouped
    if (msg.type === 'system') {
      rows.push({
        message: msg,
        isOwn: false,
        isFirstInGroup: true,
        isLastInGroup: true,
        showDateSep: !prev || !isSameDay(prev.createdAt, msg.createdAt),
      });
      continue;
    }

    const isOwn = authorId(msg) === currentUserId;
    const showDateSep = !prev || !isSameDay(prev.createdAt, msg.createdAt);

    // Don't group with system messages
    const samePrev =
      !!prev &&
      prev.type !== 'system' &&
      authorId(prev) === authorId(msg) &&
      withinGroupWindow(prev.createdAt, msg.createdAt) &&
      isSameDay(prev.createdAt, msg.createdAt);

    const sameNext =
      !!next &&
      next.type !== 'system' &&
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
  const currentUserId = useAuthStore.getState().user?.id ?? '';

  const { items, nextCursor, loading } = useChatStore(selectMessages(conversation.id));
  const initMessages = useChatStore((s) => s.initMessages);
  const prependMessages = useChatStore((s) => s.prependMessages);
  const setMessagesLoading = useChatStore((s) => s.setMessagesLoading);
  const setError = useChatStore((s) => s.setError);

  const feedRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const isFetching = useRef(false);
  const initialScrollDone = useRef(false);

  const [showNewMessages, setShowNewMessages] = useState(false);
  const isAtBottom = useRef(true);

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
    for (const m of items) {
      map[m.author.id] = m.author.username;
    }
    return map;
  }, [conversation.participants, items]);

  const rows = useMemo(
    () => (currentUserId ? buildRows(items, currentUserId) : []),
    [items, currentUserId]
  );

  const scrollToBottom = useCallback((behavior: ScrollBehavior = 'auto') => {
    bottomRef.current?.scrollIntoView({ behavior });
  }, []);

  // Initial load
  useEffect(() => {
    if (items.length > 0) {
      if (!initialScrollDone.current) {
        initialScrollDone.current = true;
        requestAnimationFrame(() => scrollToBottom());
      }
      return;
    }

    setMessagesLoading(conversation.id, true);
    getMessages(conversation.id)
      .then(({ data, nextCursor: cursor }) => {
        const sorted = [...data].reverse();
        initMessages(conversation.id, sorted, cursor);
        initialScrollDone.current = true;
        requestAnimationFrame(() => scrollToBottom());
      })
      .catch(() => setError('Failed to load messages.'));
    // Zustand actions are stable refs — intentionally omitted from deps
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conversation.id]);

  // New message appended — auto-scroll or show chip
  const prevItemCount = useRef(items.length);
  useEffect(() => {
    const added = items.length - prevItemCount.current;
    prevItemCount.current = items.length;

    if (added <= 0 || !initialScrollDone.current) return;

    if (isAtBottom.current) {
      requestAnimationFrame(() => scrollToBottom('smooth'));
    } else {
      setShowNewMessages(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items.length]);

  const handleScroll = useCallback(() => {
    const el = feedRef.current;
    if (!el) return;

    const atBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 100;
    isAtBottom.current = atBottom;
    if (atBottom) setShowNewMessages(false);

    // Load older messages when near the top
    if (el.scrollTop < 80 && nextCursor && !isFetching.current && !loading) {
      isFetching.current = true;
      const prevHeight = el.scrollHeight;

      setMessagesLoading(conversation.id, true);
      getMessages(conversation.id, nextCursor)
        .then(({ data, nextCursor: cursor }) => {
          const sorted = [...data].reverse();
          prependMessages(conversation.id, sorted, cursor);
          requestAnimationFrame(() => {
            if (feedRef.current) {
              feedRef.current.scrollTop = feedRef.current.scrollHeight - prevHeight;
            }
          });
        })
        .catch(() => setError('Failed to load older messages.'))
        .finally(() => { isFetching.current = false; });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conversation.id, nextCursor, loading]);

  if (loading && items.length === 0) {
    return <MessageFeedSkeleton />;
  }

  return (
    <Box sx={{ position: 'relative', flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      <Box
        ref={feedRef}
        onScroll={handleScroll}
        sx={{
          flex: 1,
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column',
          py: 1.5,
          // Custom scrollbar
          scrollbarWidth: 'thin',
          scrollbarColor: '#4f46e5 transparent',
          '&::-webkit-scrollbar': {
            width: 6,
          },
          '&::-webkit-scrollbar-track': {
            background: 'transparent',
          },
          '&::-webkit-scrollbar-thumb': {
            background: 'linear-gradient(180deg, #6366f1 0%, #4f46e5 50%, #7c3aed 100%)',
            borderRadius: 8,
            border: '1px solid rgba(99,102,241,0.2)',
            boxShadow: '0 0 6px rgba(99,102,241,0.4)',
          },
          '&::-webkit-scrollbar-thumb:hover': {
            background: 'linear-gradient(180deg, #818cf8 0%, #6366f1 50%, #8b5cf6 100%)',
            boxShadow: '0 0 10px rgba(99,102,241,0.7)',
          },
        }}
      >
        {loading && items.length > 0 && (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 1 }}>
            <Skeleton variant="rectangular" width={120} height={20} sx={{ borderRadius: 1 }} />
          </Box>
        )}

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

            {message.type === 'system' ? (
              <SystemMessage message={message} authorMap={authorMap} />
            ) : (
              <MessageBubble
                message={message}
                conversationId={conversation.id}
                isOwn={isOwn}
                showAvatar={!isOwn && isLastInGroup}
                showAuthor={isGroup && isFirstInGroup}
                isGroup={isGroup}
                canDeleteOthers={isGroup && isAdminOrOwner}
                onReply={onReply ?? (() => {})}
                authorMap={authorMap}
              />
            )}
          </Box>
        ))}

        <div ref={bottomRef} />
      </Box>

      {/* New messages chip */}
      {showNewMessages && (
        <Box
          sx={{
            position: 'absolute',
            bottom: 16,
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 10,
          }}
        >
          <Chip
            icon={<KeyboardArrowDownOutlined />}
            label="New messages"
            color="primary"
            size="small"
            onClick={() => {
              setShowNewMessages(false);
              scrollToBottom('smooth');
            }}
            sx={{ cursor: 'pointer', boxShadow: 3 }}
          />
        </Box>
      )}
    </Box>
  );
}
