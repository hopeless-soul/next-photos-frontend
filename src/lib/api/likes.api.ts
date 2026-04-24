import { api } from './axios';

export const likesApi = {
    like: (photoId: string) =>
        api.post<{ likeCount: number }>(`/likes/photo/${photoId}`).then(r => r.data),
    unlike: (photoId: string) =>
        api.delete<{ likeCount: number }>(`/likes/photo/${photoId}`).then(r => r.data),
    // No auth required — safe to call from any context (feed, profile, public pages).
    getLikeCount: (photoId: string) =>
        api.get<{ likeCount: number }>(`/likes/photo/${photoId}`).then(r => r.data.likeCount),
};
