import { api } from './axios';

export interface CommentAuthor {
    id: string;
    username: string;
}

export interface Comment {
    id: string;
    body: string;
    authorId: string;
    // Populated when the backend loads the author relation on findAll.
    // Optional so existing code stays compatible if the relation is not joined.
    author?: CommentAuthor;
    createdAt: string;
}

export const commentsApi = {
    getForPhoto: (photoId: string) =>
        api.get<Comment[]>(`/comments/photo/${photoId}`).then(r => r.data),
    add: (data: { photoId: string; body: string }) =>
        api.post<Comment>('/comments', data).then(r => r.data),
    remove: (id: string) =>
        api.delete(`/comments/${id}`),
};
