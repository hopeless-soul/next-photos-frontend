import { useState } from 'react';
import { useMutation, type UseMutationResult } from '@tanstack/react-query';
import { likesApi } from '@/lib/api/likes.api';
import { bookmarksApi } from '@/lib/api/bookmarks.api';

interface UsePhotoInteractionsOptions {
  initialLiked?: boolean;
  initialBookmarked?: boolean;
  initialLikeCount?: number;
}

interface UsePhotoInteractionsResult {
  /** Whether the current user has liked the photo */
  liked: boolean;
  /** Whether the current user has bookmarked the photo */
  bookmarked: boolean;
  /** Total number of likes on the photo */
  likeCount: number;
  /** Toggle like status - optimistic update */
  toggleLike: () => void;
  /** Toggle bookmark status - optimistic update */
  toggleBookmark: () => void;
  /** Like mutation object for advanced usage */
  likeMutation: UseMutationResult<unknown, Error, boolean, unknown>;
  /** Bookmark mutation object for advanced usage */
  bookmarkMutation: UseMutationResult<unknown, Error, boolean, unknown>;
}

/**
 * Hook for managing photo interactions (likes and bookmarks).
 * Handles optimistic updates and error recovery.
 *
 * @example
 * const { liked, bookmarked, likeCount, toggleLike, toggleBookmark } = usePhotoInteractions(photoId, {
 *   initialLiked: photo.isLikedByCurrent,
 *   initialBookmarked: photo.isBookmarkedByCurrent,
 *   initialLikeCount: photo.likeCount,
 * });
 */
export function usePhotoInteractions(
  photoId: string,
  options: UsePhotoInteractionsOptions = {}
): UsePhotoInteractionsResult {
  const {
    initialLiked = false,
    initialBookmarked = false,
    initialLikeCount = 0,
  } = options;

  const [liked, setLiked] = useState(initialLiked);
  const [bookmarked, setBookmarked] = useState(initialBookmarked);
  const [likeCount, setLikeCount] = useState(initialLikeCount);

  const likeMutation = useMutation({
    mutationFn: (currentlyLiked: boolean) =>
      currentlyLiked ? likesApi.unlike(photoId) : likesApi.like(photoId),
    onMutate: (currentlyLiked) => {
      setLiked(!currentlyLiked);
      setLikeCount((prev) => (currentlyLiked ? prev - 1 : prev + 1));
      return { wasLiked: currentlyLiked };
    },
    onError: (_, __, context) => {
      if (context) {
        setLiked(context.wasLiked);
        setLikeCount((prev) => (context.wasLiked ? prev + 1 : prev - 1));
      }
    },
  });

  const bookmarkMutation = useMutation({
    mutationFn: (currentlyBookmarked: boolean) =>
      currentlyBookmarked
        ? bookmarksApi.unsave(photoId)
        : bookmarksApi.save(photoId),
    onMutate: (currentlyBookmarked) => {
      setBookmarked(!currentlyBookmarked);
      return { wasBookmarked: currentlyBookmarked };
    },
    onError: (_, __, context) => {
      if (context) {
        setBookmarked(context.wasBookmarked);
      }
    },
  });

  const toggleLike = () => {
    likeMutation.mutate(liked);
  };

  const toggleBookmark = () => {
    bookmarkMutation.mutate(bookmarked);
  };

  return {
    liked,
    bookmarked,
    likeCount,
    toggleLike,
    toggleBookmark,
    likeMutation,
    bookmarkMutation,
  };
}
