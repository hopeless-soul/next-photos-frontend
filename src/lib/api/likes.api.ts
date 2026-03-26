import { api } from './axios';

export const likesApi = {
    like: (photoId: number) =>
        api.post<{ likeCount: number }>(`/likes/photo/${photoId}`).then(r => r.data),
    unlike: (photoId: number) =>
        api.delete<{ likeCount: number }>(`/likes/photo/${photoId}`).then(r => r.data),
    // No auth required — safe to call from any context (feed, profile, public pages).
    getLikeCount: (photoId: number) =>
        api.get<{ likeCount: number }>(`/likes/photo/${photoId}`).then(r => r.data.likeCount),
};
