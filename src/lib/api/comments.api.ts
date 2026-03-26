import { api } from './axios';

export interface CommentAuthor {
    id: number;
    username: string;
}

export interface Comment {
    id: number;
    body: string;
    authorId: number;
    // Populated when the backend loads the author relation on findAll.
    // Optional so existing code stays compatible if the relation is not joined.
    author?: CommentAuthor;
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
