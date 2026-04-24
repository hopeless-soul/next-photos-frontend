'use client';

import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getConversations } from '@/lib/api/chat.api';
import { useChatStore } from '@/store/chat.store';

export function useConversations() {
  const setConversations = useChatStore(s => s.setConversations);

  const query = useQuery({
    queryKey: ['conversations'],
    queryFn: getConversations,
    staleTime: Infinity, // socket events keep the store fresh
  });

  useEffect(() => {
    if (query.data) setConversations(query.data);
  }, [query.data, setConversations]);

  return { isLoading: query.isLoading, isError: query.isError };
}
