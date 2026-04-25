import { api } from './axios';

export interface User {
    id: string;
    email: string;
    username: string;
    roles: string[];
    isActive: boolean;
    avatarUrl: string | null;
    bio: string | null;
    lastSeen: string | null;
    createdAt: string;
    updatedAt: string;
    deletedAt: string | null;
    version: number;
    postCount?: number;
}

export interface QueryUserParams {
    id?: string;
    email?: string;
    username?: string;
    from?: string;
    to?: string;
}

export const usersApi = {
    getAll: (params?: QueryUserParams) => api.get<User[]>('/users', { params }).then(r => r.data),
    search: (username: string) => api.get<User[]>('/users/search', { params: { username } }).then(r => r.data),
    update: (id: string, data: any) => api.patch<User>(`/users/${id}`, data).then(r => r.data),
    remove: (id: string) => api.delete(`/users/${id}`),
    restore: (id: string) => api.patch<User>(`/users/${id}/restore`).then(r => r.data),
    getPublicProfile: (username: string) => api.get<User>(`/users/public/${username}`).then(r => r.data),
    getMe: (token?: string) =>
        api.get<User>('/users/me', token
            ? { headers: { Authorization: `Bearer ${token}` } }
            : {}
        ).then(r => r.data),
    updateMe: (data: any) => api.patch<User>('/users/me', data).then(r => r.data),
};
