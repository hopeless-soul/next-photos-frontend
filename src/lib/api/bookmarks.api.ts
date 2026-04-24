import { api } from './axios';
import { Photo } from './photos.api';

export const bookmarksApi = {
    getAll: () =>
        api.get<Photo[]>('/users/me/bookmarks/photo').then(r => r.data),
    save: (photoId: string) =>
        api.post(`/users/me/bookmarks/photo/${photoId}`).then(r => r.data),
    unsave: (photoId: string) =>
        api.delete(`/users/me/bookmarks/photo/${photoId}`),
};
