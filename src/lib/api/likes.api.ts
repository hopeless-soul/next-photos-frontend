import { api } from './axios';

export const likesApi = {
    like: (photoId: number) =>
        api.post<{ likeCount: number }>(`/likes/photo/${photoId}`).then(r => r.data),
    unlike: (photoId: number) =>
        api.delete<{ likeCount: number }>(`/likes/photo/${photoId}`).then(r => r.data),
};
