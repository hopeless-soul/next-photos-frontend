import { useEffect } from 'react';
import type { UseQueryResult } from '@tanstack/react-query';

/**
 * Hook to sync React Query results to a Zustand store setter.
 * Automatically updates the store whenever query data changes.
 *
 * @example
 * const query = useQuery({ queryKey: ['me'], queryFn: () => usersApi.getMe() });
 * useQuerySync(query, (data) => setUser(data));
 */
export function useQuerySync<T>(
  query: UseQueryResult<T, unknown>,
  setter: (data: T) => void
): void {
  useEffect(() => {
    if (query.data) {
      setter(query.data);
    }
  }, [query.data, setter]);
}
