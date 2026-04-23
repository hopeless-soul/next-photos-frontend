'use client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { photosApi } from '@/lib/api/photos.api';
import { bookmarksApi } from '@/lib/api/bookmarks.api';
import { useAuthStore } from '@/store/auth.store';

export const usePhotos = (params?: { published?: boolean; authorId?: string }) => {
    const { user } = useAuthStore();  // ← include user id in cache key

    return useQuery({
        queryKey: ['photos', user?.id, params],
        queryFn: () => photosApi.getAll(params),
        enabled: !!user,
    });

};


export const usePublishedPhotos = () => {
    const { user } = useAuthStore();
    return usePhotos({ published: true, authorId: user?.id });
};

export const useArchivedPhotos = () => {
    const { user } = useAuthStore();
    return usePhotos({ published: false, authorId: user?.id });
};

export const useCreatePhoto = () => {
    const qc = useQueryClient();
    const { user } = useAuthStore();
    return useMutation({
        mutationFn: photosApi.create,
        onSuccess: () => qc.invalidateQueries({ queryKey: ['photos', user?.id] }),
    });
};

export const useDeletePhoto = () => {
    const qc = useQueryClient();
    const { user } = useAuthStore();
    return useMutation({
        mutationFn: photosApi.remove,
        onSuccess: () => qc.invalidateQueries({ queryKey: ['photos', user?.id] }),
    });
};

export const useUpdatePhoto = () => {
    const qc = useQueryClient();
    const { user } = useAuthStore();
    return useMutation({
        mutationFn: ({ id, data }: { id: number; data: any }) => photosApi.update(id, data),
        onSuccess: () => qc.invalidateQueries({ queryKey: ['photos', user?.id] }),
    });
};

export const useMoveToArchive = () => {
    const qc = useQueryClient();
    const { user } = useAuthStore();
    return useMutation({
        mutationFn: (id: number) => photosApi.update(id, { isPublished: false }),
        onSuccess: () => qc.invalidateQueries({ queryKey: ['photos', user?.id] }),
    });
};

export const useBookmarkedPhotos = () => {
    const { user } = useAuthStore();
    return useQuery({
        queryKey: ['bookmarks', user?.id],
        queryFn: bookmarksApi.getAll,
        enabled: !!user,
    });
};