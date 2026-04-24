import { api } from './axios';
import type { Comment } from './comments.api';

export interface Photo {
    id: string;
    title: string;
    description: string;
    url: string;
    isPublished: boolean;
    createdAt: string;
    updatedAt: string;
    author?: {
        id: string;
        username: string;
        email: string;
        avatarUrl?: string | null;
    };
    likeCount?: number;
    hasLiked?: boolean;
    isSaved?: boolean;
    comments?: Comment[];
}

export const photosApi = {
    getAll: (params?: { published?: boolean; authorId?: string }) => api.get<Photo[]>('/photos', { params }).then(r => r.data),
    getOne: (id: string) => api.get<Photo>(`/photos/${id}`).then(r => r.data),
    create: (data: any) => api.post<Photo>('/photos', data).then(r => r.data),
    update: (id: string, data: any) => api.patch<Photo>(`/photos/${id}`, data).then(r => r.data),
    remove: (id: string) => api.delete(`/photos/${id}`),
    getFeed: () => api.get<Photo[]>('/photos/feed').then(r => r.data),
    getPublic: () => api.get<Photo[]>('/photos/public').then(r => r.data),
    getPublicUserPhotos: (username: string) => api.get<Photo[]>(`/photos/public/user/${username}`).then(r => r.data),
    getDailyStats: () => api.get<{ date: string; count: number }[]>('/photos/stats/daily').then(r => r.data),
    getPublicById: (id: string) => api.get<Photo>(`/photos/public/${id}`).then(r => r.data),
};
