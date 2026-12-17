'use client';

import { useQuery } from '@tanstack/react-query';
import { getConversations } from '@/lib/api/chat.api';
import { useChatStore } from '@/store/chat.store';
import { useQuerySync } from './useQuerySync';

export function useConversations() {
  const setConversations = useChatStore(s => s.setConversations);

  const query = useQuery({
    queryKey: ['conversations'],
    queryFn: getConversations,
    staleTime: Infinity, // socket events keep the store fresh
  });

  useQuerySync(query, setConversations);

  return { isLoading: query.isLoading, isError: query.isError };
}
