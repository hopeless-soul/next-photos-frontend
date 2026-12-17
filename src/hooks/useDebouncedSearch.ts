import { useState, useCallback, useRef } from 'react';

interface UseDebouncedSearchOptions {
  /** Debounce delay in milliseconds (default: 300) */
  debounceMs?: number;
  /** Minimum query length before searching (default: 2) */
  minLength?: number;
}

interface UseDebouncedSearchResult<T> {
  /** Search results */
  results: T[];
  /** Whether a search is in progress */
  searching: boolean;
  /** Execute a search with the given query */
  runSearch: (query: string) => void;
  /** Clear current results */
  clearResults: () => void;
}

/**
 * Hook for debounced search functionality.
 * Automatically cancels previous searches when a new query comes in.
 *
 * @example
 * const { results, searching, runSearch } = useDebouncedSearch(
 *   (q) => usersApi.search(q),
 *   { debounceMs: 300, minLength: 2 }
 * );
 */
export function useDebouncedSearch<T>(
  searchFn: (query: string) => Promise<T[]>,
  options: UseDebouncedSearchOptions = {}
): UseDebouncedSearchResult<T> {
  const { debounceMs = 300, minLength = 2 } = options;

  const [results, setResults] = useState<T[]>([]);
  const [searching, setSearching] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const runSearch = useCallback(
    (query: string) => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }

      if (query.length < minLength) {
        setResults([]);
        return;
      }

      debounceRef.current = setTimeout(async () => {
        setSearching(true);
        try {
          const searchResults = await searchFn(query);
          setResults(searchResults);
        } catch {
          setResults([]);
        } finally {
          setSearching(false);
        }
      }, debounceMs);
    },
    [searchFn, debounceMs, minLength]
  );

  const clearResults = useCallback(() => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }
    setResults([]);
    setSearching(false);
  }, []);

  return { results, searching, runSearch, clearResults };
}
