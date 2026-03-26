import { api } from './axios';

export interface Comment {
    id: number;
    body: string;
    authorId: number;
    createdAt: string;
}

export const commentsApi = {
    getForPhoto: (photoId: number) =>
        api.get<Comment[]>(`/comments/photo/${photoId}`).then(r => r.data),
    add: (data: { photoId: number; body: string }) =>
        api.post<Comment>('/comments', data).then(r => r.data),
    remove: (id: number) =>
        api.delete(`/comments/${id}`),
};
